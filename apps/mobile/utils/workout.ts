import type { Program } from '../types/program';

export type Repetitions = Record<number, number>;
export const REST_SECONDS = 90;
export const secondsLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)} мин ${seconds % 60} сек`;
export function programSeconds(program: Program, repetitions: Repetitions = {}) {
  return (
    program.exercises.reduce(
      (total, exercise) => total + (repetitions[exercise.id] ?? exercise.repetitions) * 5,
      0,
    ) +
    Math.max(0, program.exercises.length - 1) * REST_SECONDS
  );
}

export const monotonicNow = () => performance.now();
export const createAttemptId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
