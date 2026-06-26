import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Dumbbell, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/treinador/")({ component: Page });

function Page() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ student_id: "", title: "", description: "", notes: "" });

  const { data: students, isLoading } = useQuery({
    queryKey: ["trainer-students", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("profiles").select("id,full_name,email").eq("trainer_id", user!.id).order("full_name")).data ?? [],
  });

  const { data: workouts } = useQuery({
    queryKey: ["trainer-workouts", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("workouts").select("id").eq("trainer_id", user!.id)).data ?? [],
  });

  const create = useMutation({
    mutationFn: async () => {
      if (!form.student_id) throw new Error("Selecione um aluno");
      if (!form.title.trim()) throw new Error("Informe o título");
      const { error } = await supabase.from("workouts").insert({
        student_id: form.student_id,
        trainer_id: user!.id,
        title: form.title,
        description: form.description || null,
        notes: form.notes || null,
      });
      if (error) throw error;
      return form.student_id;
    },
    onSuccess: (studentId) => {
      toast.success("Treino criado!");
      setOpen(false);
      setForm({ student_id: "", title: "", description: "", notes: "" });
      navigate({ to: "/treinador/aluno/$id", params: { id: studentId } });
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Painel do Treinador</h1>
          <p className="text-muted-foreground">Resumo da sua atividade.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg"><Plus className="h-4 w-4 mr-2" />Criar treino</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Novo treino</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }} className="space-y-3">
              <div className="space-y-2">
                <Label>Aluno</Label>
                {students && students.length > 0 ? (
                  <Select value={form.student_id} onValueChange={(v) => setForm({ ...form, student_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Selecione um aluno" /></SelectTrigger>
                    <SelectContent>
                      {students.map((s: any) => (
                        <SelectItem key={s.id} value={s.id}>{s.full_name || s.email}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Nenhum aluno vinculado. <Link to="/treinador/alunos" className="text-primary underline">Vincular agora</Link>
                  </p>
                )}
              </div>
              <div className="space-y-2"><Label>Título</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Treino A - Peito e Tríceps" required /></div>
              <div className="space-y-2"><Label>Descrição</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="space-y-2"><Label>Observações</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} /></div>
              <DialogFooter>
                <Button type="submit" disabled={create.isPending || !students?.length}>
                  {create.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Criar e adicionar exercícios
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      {isLoading ? (
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Link to="/treinador/alunos">
            <Card className="hover:border-primary/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Alunos vinculados</CardTitle>
                <Users className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent><div className="text-3xl font-bold">{students?.length ?? 0}</div></CardContent>
            </Card>
          </Link>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Fichas criadas</CardTitle>
              <Dumbbell className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-3xl font-bold">{workouts?.length ?? 0}</div></CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}