import { useContext } from 'react';
import { ToastContext } from './ToastContext';

// Hook untuk menampilkan toast
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam <ToastProvider>');
  return ctx;
}
