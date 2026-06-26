import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/auth-form";

export const Route = createFileRoute("/login/treinador")({
  component: () => (
    <AuthForm
      role="treinador"
      title="Área do Treinador"
      subtitle="Gerencie alunos, fichas e evolução"
      oppositeHref="/login/aluno"
      oppositeLabel="Sou aluno"
    />
  ),
});