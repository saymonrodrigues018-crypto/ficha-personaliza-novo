import { createFileRoute, Outlet } from "@tanstack/react-router";
import { RoleGuard } from "@/components/role-guard";
import { AppShell } from "@/components/app-shell";
import { LayoutDashboard, Dumbbell, LineChart, User } from "lucide-react";

export const Route = createFileRoute("/aluno")({ component: Layout });

const items = [
  { to: "/aluno", label: "Dashboard", icon: LayoutDashboard },
  { to: "/aluno/treinos", label: "Meus Treinos", icon: Dumbbell },
  { to: "/aluno/evolucao", label: "Evolução", icon: LineChart },
  { to: "/aluno/perfil", label: "Perfil", icon: User },
];

function Layout() {
  return (
    <RoleGuard role="aluno">
      <AppShell items={items} areaLabel="Área do Aluno">
        <Outlet />
      </AppShell>
    </RoleGuard>
  );
}