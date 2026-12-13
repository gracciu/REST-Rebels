import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Appointment, User } from '../types';

interface AppState {
  user: User | null;
  setUser: (u: User | null) => void;
  appointment: Appointment | null;
  addAppointment: (a: Omit<Appointment, 'queue' | 'status'>) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [queueCount, setQueueCount] = useState<number>(0);

  const addAppointment: AppState['addAppointment'] = (a) => {
    const next = queueCount + 1;
    setQueueCount(next);
    setAppointment({
      ...a,
      queue: `A-${String(next).padStart(2, '0')}`,
      status: 'Dikonfirmasi',
    });
  };

  return (
    <AppContext.Provider value={{ user, setUser, appointment, addAppointment }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus dipakai di dalam AppProvider');
  return ctx;
}
