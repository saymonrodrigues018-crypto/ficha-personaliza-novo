import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UserPlus, ChevronRight } from "lucide-react";
import { Search } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/treinador/alunos")({ component: Page });

function Page() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");

  const { data: students, isLoading } = useQuery({
    queryKey: ["trainer-students-list", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: links } = await supabase
        .from("trainer_students")
        .select("student_id")
        .eq("trainer_id", user!.id);
      const ids = (links ?? []).map((l: any) => l.student_id);
      if (ids.length === 0) return [];
      const { data } = await supabase
        .from("profiles")
        .select("id,full_name,email,phone")
        .in("id", ids)
        .order("full_name");
      return data ?? [];
    },
  });

  const link = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("link_student_by_email", { _email: email });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Aluno vinculado!");
      setEmail("");
      qc.invalidateQueries({ queryKey: ["trainer-students-list", user?.id] });
      qc.invalidateQueries({ queryKey: ["trainer-students", user?.id] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const grouped = useMemo(() => {
    const list = (students ?? [])
      .filter((s) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          (s.full_name ?? "").toLowerCase().includes(q) ||
          (s.email ?? "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        (a.full_name || a.email || "").localeCompare(b.full_name || b.email || "", "pt-BR", { sensitivity: "base" })
      );
    const map = new Map<string, typeof list>();
    for (const s of list) {
      const label = (s.full_name || s.email || "?").trim().charAt(0).toUpperCase();
      const key = /[A-Z]/.test(label) ? label : "#";
      if (!map.has(key)) map.set(key, [] as any);
      map.get(key)!.push(s);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [students, search]);

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-3xl font-bold tracking-tight">Alunos</h1>

      <Card>
        <CardHeader><CardTitle className="text-base">Vincular novo aluno</CardTitle></CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => { e.preventDefault(); if (email.trim()) link.mutate(); }}
            className="flex flex-col sm:flex-row gap-2 sm:items-end"
          >
            <div className="flex-1 space-y-2">
              <Label>Email do aluno</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aluno@email.com" required />
            </div>
            <Button type="submit" disabled={link.isPending}>
              {link.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
              Vincular
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
      {!isLoading && students?.length === 0 && (
        <p className="text-muted-foreground">Nenhum aluno vinculado ainda.</p>
      )}

      {!isLoading && (students?.length ?? 0) > 0 && (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar aluno por nome..."
              className="pl-9"
            />
          </div>

          {grouped.length === 0 && (
            <p className="text-muted-foreground text-sm">Nenhum aluno encontrado.</p>
          )}

          <div className="space-y-6 scroll-smooth">
            {grouped.map(([letter, items]) => (
              <section key={letter} className="space-y-2">
                <div className="sticky top-0 z-10 bg-background/95 backdrop-blur py-1">
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-primary/10 px-2 text-xs font-bold text-primary">
                    {letter}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {items.map((s) => {
                    const initials = (s.full_name || s.email || "?")
                      .split(" ")
                      .map((p) => p.charAt(0))
                      .slice(0, 2)
                      .join("")
                      .toUpperCase();
                    return (
                      <Link key={s.id} to="/treinador/aluno/$id" params={{ id: s.id }}>
                        <Card className="hover:border-primary/50 hover:bg-accent/30 transition-colors">
                          <CardContent className="p-3 flex items-center gap-3">
                            <div className="h-10 w-10 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
                              {initials}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold truncate">{s.full_name || s.email}</div>
                              <div className="text-xs text-muted-foreground truncate">{s.email}</div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}