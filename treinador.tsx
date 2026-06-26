import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Dumbbell, GraduationCap, UserCog, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground" style={{ background: "var(--gradient-dark)" }}>
      <header className="px-6 py-5 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
            <Dumbbell className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-bold tracking-tight text-lg">Ficha Personalizada</span>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-12 pb-16 text-center">
        <div className="inline-block px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-xs font-medium text-primary mb-6 uppercase tracking-widest">
          Plataforma Fitness Profissional
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
          Treine com <span style={{ background: "var(--gradient-primary)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>precisão</span>.<br />
          Acompanhe a evolução.
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-12">
          Sistema completo para alunos e treinadores. Fichas personalizadas, acompanhamento de evolução e gestão profissional.
        </p>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <AccessCard
            to="/login/aluno"
            icon={GraduationCap}
            title="Sou Aluno"
            description="Acesse seus treinos, ficha completa e acompanhe sua evolução física."
          />
          <AccessCard
            to="/login/treinador"
            icon={UserCog}
            title="Sou Treinador"
            description="Gerencie alunos, crie fichas personalizadas e registre evoluções."
          />
        </div>
      </section>
    </div>
  );
}

function AccessCard({ to, icon: Icon, title, description }: { to: string; icon: typeof GraduationCap; title: string; description: string }) {
  return (
    <Link
      to={to}
      className="group block text-left p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <div className="h-12 w-12 rounded-lg flex items-center justify-center mb-4 bg-primary/10 border border-primary/30 group-hover:bg-primary/20 transition">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4">{description}</p>
      <div className="flex items-center gap-2 text-primary font-medium text-sm">
        Entrar <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}
