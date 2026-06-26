import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Loader2, Folder, FolderOpen, ChevronDown, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/aluno/treinos")({ component: Page });

function Page() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const { data, isLoading } = useQuery({
    queryKey: ["aluno-workouts-full", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase
        .from("workouts")
        .select("*, exercises(*)")
        .eq("student_id", user!.id)
        .order("created_at", { ascending: false })).data ?? [],
  });

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`aluno-${user.id}-sync`)
      .on("postgres_changes", { event: "*", schema: "public", table: "workouts", filter: `student_id=eq.${user.id}` }, () => {
        qc.invalidateQueries({ queryKey: ["aluno-workouts-full", user.id] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "exercises" }, () => {
        qc.invalidateQueries({ queryKey: ["aluno-workouts-full", user.id] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, qc]);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = (data ?? []).filter((w: any) => {
      if (!q) return true;
      return (
        w.title?.toLowerCase().includes(q) ||
        w.category?.toLowerCase().includes(q)
      );
    });
    const map = new Map<string, any[]>();
    for (const w of list) {
      const key = w.category || "Sem categoria";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(w);
    }
    return Array.from(map.entries())
      .map(([cat, items]) => ({
        category: cat,
        items: items.sort((a, b) => a.title.localeCompare(b.title)),
      }))
      .sort((a, b) => a.category.localeCompare(b.category));
  }, [data, search]);

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-3xl font-bold tracking-tight">Meus Treinos</h1>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar ficha ou categoria..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      {isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
      {!isLoading && data?.length === 0 && (
        <p className="text-muted-foreground">Você ainda não tem treinos. Aguarde seu treinador.</p>
      )}
      {grouped.map((group) => (
        <section key={group.category} className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground px-1">
            {group.category}
            <span className="ml-2 text-xs normal-case font-normal">({group.items.length})</span>
          </h2>
          <div className="space-y-3">
            {group.items.map((w: any) => {
              const open = !!openIds[w.id];
              const exercises = (w.exercises ?? []).sort(
                (a: any, b: any) => a.order_index - b.order_index,
              );
              return (
                <Collapsible
                  key={w.id}
                  open={open}
                  onOpenChange={(v) => setOpenIds((s) => ({ ...s, [w.id]: v }))}
                >
                  <Card className="overflow-hidden">
                    <CollapsibleTrigger asChild>
                      <CardHeader className="cursor-pointer hover:bg-muted/40 transition-colors">
                        <CardTitle className="flex items-center gap-3">
                          {open ? (
                            <FolderOpen className="h-5 w-5 text-primary shrink-0" />
                          ) : (
                            <Folder className="h-5 w-5 text-primary shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate">{w.title}</span>
                              {!w.is_active && (
                                <span className="text-xs text-muted-foreground">Inativo</span>
                              )}
                            </div>
                            <div className="text-xs font-normal text-muted-foreground mt-0.5">
                              {exercises.length} exercício{exercises.length === 1 ? "" : "s"}
                            </div>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
                          />
                        </CardTitle>
                        {w.description && (
                          <p className="text-sm text-muted-foreground pl-8">{w.description}</p>
                        )}
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="space-y-2">
                        {w.notes && <p className="text-sm text-muted-foreground">{w.notes}</p>}
                        <div className="space-y-2 pt-2">
                          {exercises.map((ex: any) => (
                            <div
                              key={ex.id}
                              className="p-2 rounded-md bg-muted/40 border border-border"
                            >
                              <div className="font-medium">{ex.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {ex.sets}× {ex.reps} · {ex.rest_seconds}s descanso
                              </div>
                              {(ex.muscle_group || ex.equipment) && (
                                <div className="text-xs text-muted-foreground">
                                  {[ex.muscle_group, ex.category, ex.equipment]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </div>
                              )}
                              {ex.notes && (
                                <div className="text-xs text-muted-foreground italic">
                                  {ex.notes}
                                </div>
                              )}
                            </div>
                          ))}
                          {exercises.length === 0 && (
                            <p className="text-xs text-muted-foreground italic">
                              Nenhum exercício nesta ficha.
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}