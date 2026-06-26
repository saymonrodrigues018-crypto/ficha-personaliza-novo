export type ExecutionType = "repeticao" | "tempo" | "misto";
export type ExerciseEntry = { name: string; equipment: string[]; type?: ExecutionType };
export type Catalog = Record<string, ExerciseEntry[]>;

export const EXERCISE_CATALOG: Catalog = {
  Costas: [
    { name: "Puxada alta frente", equipment: ["Polia alta", "Crossover"] },
    { name: "Puxada alta supinada", equipment: ["Polia alta", "Crossover"] },
    { name: "Barra fixa", equipment: ["Barra fixa"] },
    { name: "Pulldown", equipment: ["Polia alta", "Máquina hammer"] },
    { name: "Remada baixa", equipment: ["Polia baixa", "Crossover"] },
    { name: "Remada curvada", equipment: ["Barra", "Halteres"] },
    { name: "Remada unilateral", equipment: ["Halteres", "Polia baixa"] },
    { name: "Remada cavalinho", equipment: ["Barra"] },
    { name: "Remada articulada", equipment: ["Máquina hammer"] },
    { name: "Hiperextensão lombar", equipment: ["Banco romano"] },
    { name: "Stiff", equipment: ["Barra", "Halteres"] },
  ],
  Peito: [
    { name: "Supino reto", equipment: ["Banco reto", "Barra", "Halteres"] },
    { name: "Supino inclinado", equipment: ["Banco inclinado", "Barra", "Halteres"] },
    { name: "Supino declinado", equipment: ["Barra", "Halteres"] },
    { name: "Supino máquina", equipment: ["Máquina hammer"] },
    { name: "Supino articulado", equipment: ["Máquina hammer"] },
    { name: "Crucifixo reto", equipment: ["Banco reto", "Halteres"] },
    { name: "Crucifixo inclinado", equipment: ["Banco inclinado", "Halteres"] },
    { name: "Peck deck", equipment: ["Máquina voador"] },
    { name: "Crossover", equipment: ["Crossover"] },
    { name: "Flexão tradicional", equipment: ["Peso corporal"] },
    { name: "Flexão inclinada", equipment: ["Banco inclinado"] },
    { name: "Flexão declinada", equipment: ["Banco"] },
  ],
  Ombro: [
    { name: "Desenvolvimento militar", equipment: ["Barra", "Máquina"] },
    { name: "Desenvolvimento halteres", equipment: ["Halteres"] },
    { name: "Elevação lateral", equipment: ["Halteres", "Polia", "Máquina"] },
    { name: "Elevação frontal", equipment: ["Halteres", "Polia", "Barra"] },
    { name: "Crucifixo invertido", equipment: ["Halteres", "Máquina"] },
    { name: "Arnold press", equipment: ["Halteres"] },
    { name: "Face pull", equipment: ["Polia", "Corda"] },
  ],
  Bíceps: [
    { name: "Rosca direta", equipment: ["Barra W", "Barra reta", "Halteres"] },
    { name: "Rosca alternada", equipment: ["Halteres"] },
    { name: "Rosca martelo", equipment: ["Halteres"] },
    { name: "Rosca concentrada", equipment: ["Halteres"] },
    { name: "Rosca Scott", equipment: ["Banco Scott", "Barra W", "Halteres"] },
    { name: "Rosca inversa", equipment: ["Barra W", "Barra reta", "Halteres"] },
  ],
  Tríceps: [
    { name: "Tríceps pulley", equipment: ["Polia", "Barra W"] },
    { name: "Tríceps francês", equipment: ["Barra W", "Halteres"] },
    { name: "Tríceps testa", equipment: ["Barra W", "Halteres"] },
    { name: "Mergulho", equipment: ["Banco"] },
    { name: "Coice", equipment: ["Halteres", "Polia"] },
    { name: "Tríceps corda", equipment: ["Polia", "Corda"] },
  ],
  Antebraço: [
    { name: "Rosca punho", equipment: ["Halteres", "Barra"] },
    { name: "Rosca punho inversa", equipment: ["Halteres", "Barra"] },
    { name: "Farmer walk", equipment: ["Halteres", "Kettlebell"], type: "misto" },
    { name: "Pegada estática", equipment: ["Barra", "Halteres"], type: "tempo" },
  ],
  Abdômen: [
    { name: "Abdominal reto", equipment: ["Colchonete"] },
    { name: "Abdominal infra", equipment: ["Colchonete", "Banco"] },
    { name: "Abdominal oblíquo", equipment: ["Colchonete"] },
    { name: "Prancha", equipment: ["Colchonete"], type: "tempo" },
    { name: "Elevação de pernas", equipment: ["Banco", "Colchonete"] },
    { name: "Crunch máquina", equipment: ["Máquina abdominal"] },
    { name: "Ab wheel", equipment: ["Roda abdominal"] },
  ],
  Lombar: [
    { name: "Hiperextensão", equipment: ["Banco romano"] },
    { name: "Good morning", equipment: ["Barra", "Halteres"] },
    { name: "Stiff", equipment: ["Barra", "Halteres"] },
    { name: "Terra", equipment: ["Barra"] },
  ],
  Quadríceps: [
    { name: "Agachamento livre", equipment: ["Barra"] },
    { name: "Agachamento smith", equipment: ["Smith"] },
    { name: "Leg press", equipment: ["Leg press"] },
    { name: "Cadeira extensora", equipment: ["Máquina"] },
    { name: "Afundo", equipment: ["Halteres", "Barra"] },
    { name: "Hack squat", equipment: ["Máquina hack"] },
    { name: "Passada", equipment: ["Halteres", "Barra"] },
  ],
  "Posterior de coxa": [
    { name: "Mesa flexora", equipment: ["Mesa flexora"] },
    { name: "Stiff", equipment: ["Barra", "Halteres"] },
    { name: "Levantamento terra romeno", equipment: ["Barra", "Halteres"] },
    { name: "Flexora em pé", equipment: ["Máquina"] },
    { name: "Glute ham raise", equipment: ["Máquina"] },
  ],
  Glúteos: [
    { name: "Elevação pélvica", equipment: ["Barra", "Halteres", "Banco"] },
    { name: "Coice polia", equipment: ["Polia"] },
    { name: "Agachamento sumô", equipment: ["Barra", "Halteres"] },
    { name: "Abdução", equipment: ["Máquina abdutora"] },
    { name: "Avanço", equipment: ["Halteres", "Barra"] },
    { name: "Ponte glútea", equipment: ["Barra", "Halteres"] },
  ],
  Panturrilha: [
    { name: "Panturrilha em pé", equipment: ["Máquina panturrilha", "Smith"] },
    { name: "Panturrilha sentado", equipment: ["Máquina panturrilha"] },
    { name: "Panturrilha leg press", equipment: ["Leg press"] },
    { name: "Panturrilha unilateral", equipment: ["Halteres"] },
  ],
  Adutores: [
    { name: "Adução máquina", equipment: ["Máquina adutora"] },
    { name: "Agachamento sumô", equipment: ["Barra", "Halteres"] },
    { name: "Passada lateral", equipment: ["Halteres"] },
  ],
  Abdutores: [
    { name: "Abdução máquina", equipment: ["Máquina abdutora"] },
    { name: "Elevação lateral perna", equipment: ["Caneleira", "Faixa elástica"] },
    { name: "Caminhada elástica", equipment: ["Faixa elástica"] },
  ],
  Trapézio: [
    { name: "Encolhimento barra", equipment: ["Barra"] },
    { name: "Encolhimento halteres", equipment: ["Halteres"] },
    { name: "Remada alta", equipment: ["Barra", "Polia"] },
  ],
  Cardio: [
    { name: "Esteira", equipment: ["Esteira"], type: "tempo" },
    { name: "Bicicleta", equipment: ["Bicicleta ergométrica"], type: "tempo" },
    { name: "Escada", equipment: ["Escada"], type: "tempo" },
    { name: "Elíptico", equipment: ["Elíptico"], type: "tempo" },
    { name: "Corrida", equipment: ["Esteira"], type: "tempo" },
    { name: "Caminhada", equipment: ["Esteira"], type: "tempo" },
  ],
};

export const MUSCLE_GROUPS = Object.keys(EXERCISE_CATALOG);

export function getExecutionType(muscle: string, name: string): ExecutionType {
  const ex = EXERCISE_CATALOG[muscle]?.find((e) => e.name === name);
  return ex?.type ?? "repeticao";
}
