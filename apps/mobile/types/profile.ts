import type { ProgramLevel } from './program';

export type UserProfile = {
  name: string;
  email: string;
  level: ProgramLevel;
  goal: string;
};
