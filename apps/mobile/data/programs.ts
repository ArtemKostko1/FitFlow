import type { Program, ProgramLevel } from '../types/program';

export const programLevelLabels: Record<ProgramLevel, string> = {
  beginner: 'Начальный',
  intermediate: 'Средний',
};

export const programs: Program[] = [
  { id: 'full-body', title: 'Всё тело', durationMinutes: 25, level: 'beginner', isFavorite: true },
  {
    id: 'strong-core',
    title: 'Сильный корпус',
    durationMinutes: 20,
    level: 'intermediate',
    isFavorite: false,
  },
  {
    id: 'morning-warmup',
    title: 'Утренняя разминка',
    durationMinutes: 10,
    level: 'beginner',
    isFavorite: false,
  },
  {
    id: 'cardio',
    title: 'Кардиотренировка',
    durationMinutes: 30,
    level: 'intermediate',
    isFavorite: false,
  },
  {
    id: 'stretching',
    title: 'Растяжка',
    durationMinutes: 15,
    level: 'beginner',
    isFavorite: false,
  },
  {
    id: 'strength',
    title: 'Силовая тренировка',
    durationMinutes: 40,
    level: 'intermediate',
    isFavorite: false,
  },
];
