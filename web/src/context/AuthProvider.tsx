import { useState, type ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import { authService } from '../services/authService';
import type { AdminSession } from '../types/auth';

// Data login disimpan di sessionStorage supaya tidak hilang saat refresh.
// Kalau tab ditutup, otomatis harus login lagi.
const KEY = 'medicare-admin';

function getSavedAdmin(): AdminSession | null {
  const saved = sessionStorage.getItem(KEY);
  if (!saved) return null;
  return JSON.parse(saved);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminSession | null>(getSavedAdmin);

  async function login(username: string, password: string) {
    const data = await authService.login(username, password);
    sessionStorage.setItem(KEY, JSON.stringify(data));
    setAdmin(data);
  }

  function logout() {
    sessionStorage.removeItem(KEY);
    setAdmin(null);
  }

  return <AuthContext.Provider value={{ admin, login, logout }}>{children}</AuthContext.Provider>;
}
