import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/auth-form";

export const Route = createFileRoute("/login/aluno")({
  component: () => (
    <AuthForm
      role="aluno"
      title="Área do Aluno"
      subtitle="Entre para acessar seus treinos e evolução"
      oppositeHref="/login/treinador"
      oppositeLabel="Sou treinador"
    />
  ),
});