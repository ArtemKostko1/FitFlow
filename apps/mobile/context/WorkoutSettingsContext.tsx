import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Repetitions } from '../utils/workout';

type Settings = Record<number, Repetitions>;
const Context = createContext<{
  settings: Settings;
  save: (programId: number, values: Repetitions) => void;
} | null>(null);
export function WorkoutSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>({});
  const save = (programId: number, values: Repetitions) =>
    setSettings((current) => ({ ...current, [programId]: { ...values } }));
  return <Context.Provider value={{ settings, save }}>{children}</Context.Provider>;
}
export function useWorkoutSettings() {
  const value = useContext(Context);
  if (!value) throw new Error('WorkoutSettingsProvider is missing');
  return value;
}
