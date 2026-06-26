import { useState, useEffect } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, AppRole } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dumbbell, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  email: z.string().trim().email("Email inválido").max(255),
  password: z.string().min(6, "Mínimo 6 caracteres").max(100),
  full_name: z.string().trim().min(2, "Informe seu nome").max(100).optional(),
});

export function AuthForm({ role, title, subtitle, oppositeHref, oppositeLabel }: {
  role: AppRole; title: string; subtitle: string; oppositeHref: string; oppositeLabel: string;
}) {
  const navigate = useNavigate();
  const { user, role: currentRole, loading: authLoading, refreshRole } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (authLoading) return;
    if (user && currentRole) {
      navigate({ to: currentRole === "treinador" ? "/treinador" : "/aluno" });
    }
  }, [user, currentRole, authLoading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const parsed = schema.safeParse({ email, password, full_name: mode === "signup" ? fullName : undefined });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0].message);
        setBusy(false); return;
      }

      if (mode === "signup") {
        const redirectUrl = `${window.location.origin}/`;
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: redirectUrl,
            data: { full_name: fullName, role },
          },
        });
        if (error) throw error;
        if (!data.session) {
          toast.success("Conta criada! Verifique seu email para confirmar.");
        } else {
          await refreshRole();
          toast.success("Conta criada com sucesso!");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // Validate role
        const { data: roleRow } = await supabase
          .from("user_roles").select("role").eq("user_id", data.user.id).maybeSingle();
        const userRole = roleRow?.role as AppRole | undefined;
        if (userRole !== role) {
          await supabase.auth.signOut();
          toast.error(
            userRole
              ? `Esta conta é de ${userRole === "treinador" ? "treinador" : "aluno"}. Use a tela correta para entrar.`
              : "Conta sem permissão definida."
          );
          setBusy(false);
          return;
        }
        await refreshRole();
        toast.success("Bem-vindo!");
        navigate({ to: role === "treinador" ? "/treinador" : "/aluno" });
      }
    } catch (err: any) {
      toast.error(err.message ?? "Erro ao processar");
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    const emailParsed = z.string().trim().email("Email inválido").max(255).safeParse(email);
    if (!emailParsed.success) {
      toast.error("Informe seu email para recuperar a senha");
      return;
    }
    setResetting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(emailParsed.data, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success("Enviamos um link de recuperação para seu email.");
    } catch (err: any) {
      toast.error(err.message ?? "Erro ao enviar email");
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--gradient-dark)" }}>
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
            <Dumbbell className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl">Ficha Personalizada</span>
        </Link>

        <div className="bg-card border border-border rounded-xl p-6 md:p-8" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          </div>

          <Tabs value={mode} onValueChange={(v) => setMode(v as any)} className="mb-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="signup">Criar conta</TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="name">Nome completo</Label>
                <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            </div>
            <Button type="submit" disabled={busy} className="w-full">
              {busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {mode === "login" ? "Entrar" : "Criar conta"}
            </Button>
          </form>

          {mode === "login" && (
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={resetting}
                className="text-sm text-muted-foreground hover:text-primary hover:underline disabled:opacity-50"
              >
                {resetting ? "Enviando..." : "Esqueci minha senha"}
              </button>
            </div>
          )}

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <Link to={oppositeHref} className="text-primary hover:underline">{oppositeLabel}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}