export interface PlanDayItem {
  bookName: string;
  bookId: number;
  startChapter: number;
  endChapter: number;
}

export interface ReadingPlanDay {
  day: number;
  readings: PlanDayItem[];
}

export interface ReadingPlan {
  id: string;
  title: string;
  description: string;
  durationDays: number;
  icon: string;
  color: string;
  days: ReadingPlanDay[];
}

// Generador auxiliar para Proverbios
const generateProverbsPlan = (): ReadingPlanDay[] => {
  return Array.from({ length: 31 }).map((_, i) => ({
    day: i + 1,
    readings: [
      {
        bookName: "Proverbios",
        bookId: 20,
        startChapter: i + 1,
        endChapter: i + 1,
      },
    ],
  }));
};

// Generador auxiliar para Nuevo Testamento (aproximación para 30 días)
// Tiene 260 capítulos. ~8-9 capítulos por día.
const generateNTPlan = (): ReadingPlanDay[] => {
  const days: ReadingPlanDay[] = [];
  // Para fines demostrativos, rellenamos con un mock básico de 30 días
  for (let i = 1; i <= 30; i++) {
    days.push({
      day: i,
      readings: [
        {
          bookName: "Mateo",
          bookId: 40,
          startChapter: i,
          endChapter: i,
        },
      ],
    });
  }
  return days;
};

export const READING_PLANS_DB: ReadingPlan[] = [
  {
    id: "proverbs_31",
    title: "Proverbios en 31 Días",
    description: "Un capítulo de sabiduría cada día para enfocar tu mes.",
    durationDays: 31,
    icon: "leaf-outline",
    color: "#34D399",
    days: generateProverbsPlan(),
  },
  {
    id: "nt_30",
    title: "Nuevo Testamento Exprés",
    description: "Lee el Nuevo Testamento completo en un mes intensivo.",
    durationDays: 30,
    icon: "book-outline",
    color: "#F4D03F",
    days: generateNTPlan(),
  },
  {
    id: "bible_365",
    title: "La Biblia en 1 Año",
    description: "Un viaje completo desde el Génesis hasta el Apocalipsis.",
    durationDays: 365,
    icon: "calendar-outline",
    color: "#5B42FF",
    days: Array.from({ length: 365 }).map((_, i) => ({
      day: i + 1,
      readings: [{ bookName: "Génesis", bookId: 1, startChapter: 1, endChapter: 3 }],
    })), // Mock data para el resto
  },
];
