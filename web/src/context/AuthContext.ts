import { createContext } from 'react';
import type { AdminSession } from '../types/auth';

export interface AuthContextValue {
  // null = belum login
  admin: AdminSession | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
