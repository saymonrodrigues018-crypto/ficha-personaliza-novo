import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, LineChart, Loader2 } from "lucide-react";

export const Route = createFileRoute("/aluno/")({ component: Page });

function Page() {
  const { user } = useAuth();

  const { data: workouts, isLoading } = useQuery({
    queryKey: ["aluno-workouts", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("workouts").select("id,title,is_active").eq("student_id", user!.id)).data ?? [],
  });

  const { data: evolution } = useQuery({
    queryKey: ["aluno-evolution-count", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("evolution").select("id").eq("student_id", user!.id)).data ?? [],
  });

  const active = workouts?.filter((w) => w.is_active).length ?? 0;

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Olá!</h1>
        <p className="text-muted-foreground">Bem-vindo à sua área de treinos.</p>
      </div>

      {isLoading ? (
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Link to="/aluno/treinos">
            <Card className="hover:border-primary/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Treinos ativos</CardTitle>
                <Dumbbell className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent><div className="text-3xl font-bold">{active}</div></CardContent>
            </Card>
          </Link>
          <Link to="/aluno/evolucao">
            <Card className="hover:border-primary/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Registros de evolução</CardTitle>
                <LineChart className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent><div className="text-3xl font-bold">{evolution?.length ?? 0}</div></CardContent>
            </Card>
          </Link>
        </div>
      )}
    </div>
  );
}