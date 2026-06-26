import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Mail, Phone, User as UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";

export const Route = createFileRoute("/aluno/perfil")({ component: Page });

function Page() {
  const { user } = useAuth();
  const [form, setForm] = useState({ full_name: "", phone: "", bio: "" });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [trainers, setTrainers] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name,phone,bio").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) setForm({ full_name: data.full_name ?? "", phone: data.phone ?? "", bio: data.bio ?? "" });
      setLoading(false);
    });
    loadTrainers();
  }, [user]);

  const loadTrainers = async () => {
    if (!user) return;
    const { data: links } = await supabase
      .from("trainer_students")
      .select("trainer_id")
      .eq("student_id", user.id);
    const ids = (links ?? []).map((l) => l.trainer_id);
    if (ids.length === 0) { setTrainers([]); return; }
    const { data: profs } = await supabase
      .from("profiles")
      .select("id,full_name,email,phone,bio,avatar_url")
      .in("id", ids);
    setTrainers(profs ?? []);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").update(form).eq("id", user.id);
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Perfil atualizado");
  };

  if (loading) return <Loader2 className="h-6 w-6 animate-spin text-primary" />;

  return (
    <div className="max-w-xl space-y-6">
      <Card>
        <CardHeader><CardTitle>Meu Perfil</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2"><Label>Email</Label><Input value={user?.email ?? ""} disabled /></div>
            <div className="space-y-2"><Label>Nome completo</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Telefone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="space-y-2"><Label>Bio</Label><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} /></div>
            <Button type="submit" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Salvar</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Meus Treinadores</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {trainers.length === 0 ? (
            <p className="text-sm text-muted-foreground">Você ainda não está vinculado a nenhum treinador.</p>
          ) : (
            trainers.map((t) => (
              <div key={t.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                <Avatar className="h-12 w-12">
                  {t.avatar_url ? <AvatarImage src={t.avatar_url} alt={t.full_name} /> : null}
                  <AvatarFallback><UserIcon className="h-5 w-5" /></AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="font-medium">{t.full_name || "Treinador"}</div>
                  {t.email && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3" /> {t.email}
                    </div>
                  )}
                  {t.phone && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="h-3 w-3" /> {t.phone}
                    </div>
                  )}
                  {t.bio && <p className="text-sm text-muted-foreground mt-1">{t.bio}</p>}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}