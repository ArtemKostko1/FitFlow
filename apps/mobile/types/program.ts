export type ProgramLevel = 'beginner' | 'intermediate';

export type Program = {
  id: string;
  title: string;
  durationMinutes: number;
  level: ProgramLevel;
  isFavorite: boolean;
};
