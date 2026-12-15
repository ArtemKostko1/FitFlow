import type { WorkoutHistoryEntry, WorkoutStatistics } from '../types/progress';

export const workoutStatistics: WorkoutStatistics = {
  weeklyCalories: 360,
  workoutCount: 3,
  totalMinutes: 55,
};

export const workoutHistory: WorkoutHistoryEntry[] = [
  { id: 'history-full-body', title: 'Всё тело', durationMinutes: 25, dateLabel: 'Сегодня' },
  { id: 'history-strong-core', title: 'Сильный корпус', durationMinutes: 20, dateLabel: 'Вчера' },
  {
    id: 'history-morning-warmup',
    title: 'Утренняя разминка',
    durationMinutes: 10,
    dateLabel: 'Понедельник',
  },
];
