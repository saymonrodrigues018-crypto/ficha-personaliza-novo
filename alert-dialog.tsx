import { ReactNode } from "react";
import { Navigate } from "@tanstack/react-router";
import { useAuth, AppRole } from "@/lib/auth-context";
import { Loader2 } from "lucide-react";

export function RoleGuard({ role, children }: { role: AppRole; children: ReactNode }) {
  const { user, role: userRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!user) return <Navigate to={role === "aluno" ? "/login/aluno" : "/login/treinador"} />;
  if (userRole !== role) {
    // wrong area
    return <Navigate to={userRole === "treinador" ? "/treinador" : userRole === "aluno" ? "/aluno" : "/"} />;
  }
  return <>{children}</>;
}