import { createFileRoute, Outlet } from "@tanstack/react-router";
import { RoleGuard } from "@/components/role-guard";
import { AppShell } from "@/components/app-shell";
import { LayoutDashboard, Users, User } from "lucide-react";

export const Route = createFileRoute("/treinador")({ component: Layout });

const items = [
  { to: "/treinador", label: "Dashboard", icon: LayoutDashboard },
  { to: "/treinador/alunos", label: "Alunos", icon: Users },
  { to: "/treinador/perfil", label: "Perfil", icon: User },
];

function Layout() {
  return (
    <RoleGuard role="treinador">
      <AppShell items={items} areaLabel="Área do Treinador">
        <Outlet />
      </AppShell>
    </RoleGuard>
  );
}