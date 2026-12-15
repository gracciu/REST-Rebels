import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

// Halaman admin hanya bisa dibuka setelah login
export function RequireAuth({ children }: { children: ReactNode }) {
  const { admin } = useAuth();

  // belum login, arahkan ke halaman login
  if (!admin) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
