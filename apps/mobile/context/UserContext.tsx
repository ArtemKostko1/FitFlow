import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

import { apiRequest } from '../api/client';

type User = { name: string; email: string };
type UserContextValue = {
  user: User | null;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  async function register(name: string, email: string, password: string) {
    setUser(await apiRequest<User>('/api/auth/register', undefined, { name, email, password }));
  }

  async function login(email: string, password: string) {
    setUser(await apiRequest<User>('/api/auth/login', undefined, { email, password }));
  }

  return (
    <UserContext.Provider value={{ user, register, login, logout: () => setUser(null) }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within UserProvider');
  return context;
}
