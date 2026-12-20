export type ProgramLevel = 'beginner' | 'intermediate';

export type Program = {
  id: number;
  title: string;
  exercises: { id: number; title: string; repetitions: number }[];
  level: ProgramLevel;
  description: string;
  caloriesPerMinute: number;
};

export const programLevelLabels: Record<ProgramLevel, string> = {
  beginner: 'Начальный',
  intermediate: 'Средний',
};
