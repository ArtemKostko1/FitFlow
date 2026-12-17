import { createContext, useContext, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type User = { name: string; email: string };
type Account = User & { password: string };
type AuthError = 'duplicate' | 'unknown' | 'password';
type UserContextValue = {
  user: User | null;
  register: (name: string, email: string, password: string) => AuthError | undefined;
  login: (email: string, password: string) => AuthError | undefined;
  logout: () => void;
};

const UserContext = createContext<UserContextValue | null>(null);
const normalizeEmail = (email: string) => email.trim().toLowerCase();

export function UserProvider({ children }: { children: ReactNode }) {
  const accounts = useRef<Account[]>([
    { name: 'Artem Kostko', email: 'artem.kostko@mail.ru', password: '12345678' },
  ]);
  const [user, setUser] = useState<User | null>(null);

  function register(name: string, email: string, password: string): AuthError | undefined {
    const normalizedEmail = normalizeEmail(email);
    if (accounts.current.some((account) => account.email === normalizedEmail)) return 'duplicate';
    const newUser = { name: name.trim(), email: normalizedEmail };
    accounts.current.push({ ...newUser, password });
    setUser(newUser);
    return undefined;
  }

  function login(email: string, password: string): AuthError | undefined {
    const account = accounts.current.find((item) => item.email === normalizeEmail(email));
    if (!account) return 'unknown';
    if (account.password !== password) return 'password';
    setUser({ name: account.name, email: account.email });
    return undefined;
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
