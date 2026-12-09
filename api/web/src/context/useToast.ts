import { useContext } from 'react';
import { ToastContext } from './ToastContext';

/** Menampilkan notifikasi toast dari komponen mana pun. */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam <ToastProvider>');
  return ctx;
}
