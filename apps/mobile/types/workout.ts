export type ExerciseResult = {
  exerciseId: number;
  repetitions: number;
  status: 'completed' | 'incomplete' | 'not_started';
  durationSeconds: number;
  restSeconds: number | null;
};
export type WorkoutSubmission = {
  programId: number;
  userKey: string;
  attemptId: string;
  status: 'completed' | 'interrupted';
  exercises: ExerciseResult[];
};
export type Workout = {
  id: number;
  programTitle: string;
  durationSeconds: number;
  exerciseSeconds: number;
  calories: number;
  createdAt: string;
  status: 'completed' | 'interrupted';
  exercises: (ExerciseResult & { title: string })[];
};
