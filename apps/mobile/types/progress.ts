export type WorkoutStatistics = {
  weeklyCalories: number;
  workoutCount: number;
  totalMinutes: number;
};

export type WorkoutHistoryEntry = {
  id: string;
  title: string;
  durationMinutes: number;
  dateLabel: string;
};
