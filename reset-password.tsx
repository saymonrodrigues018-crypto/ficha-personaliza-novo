import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

export const Route = createFileRoute("/aluno/evolucao")({ component: Page });

function Page() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["aluno-evolution", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase
        .from("evolution")
        .select("*")
        .eq("student_id", user!.id)
        .order("recorded_at", { ascending: false })).data ?? [],
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-3xl font-bold tracking-tight">Evolução</h1>
      {isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
      {!isLoading && data?.length === 0 && (
        <p className="text-muted-foreground">Nenhum registro ainda.</p>
      )}
      <div className="grid md:grid-cols-2 gap-3">
        {data?.map((e: any) => (
          <Card key={e.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{format(new Date(e.recorded_at), "dd/MM/yyyy")}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm grid grid-cols-2 gap-1">
              {e.weight_kg != null && <div>Peso: <b>{e.weight_kg} kg</b></div>}
              {e.body_fat_percent != null && <div>%G: <b>{e.body_fat_percent}%</b></div>}
              {e.chest_cm != null && <div>Peito: <b>{e.chest_cm}</b></div>}
              {e.waist_cm != null && <div>Cintura: <b>{e.waist_cm}</b></div>}
              {e.hip_cm != null && <div>Quadril: <b>{e.hip_cm}</b></div>}
              {e.arm_cm != null && <div>Braço: <b>{e.arm_cm}</b></div>}
              {e.thigh_cm != null && <div>Coxa: <b>{e.thigh_cm}</b></div>}
              {e.notes && <div className="col-span-2 text-muted-foreground mt-1">{e.notes}</div>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}