export type WeeklyStatistics = {
  workoutCount: number;
  durationSeconds: number;
  calories: number;
  days: { date: string; calories: number }[];
};
