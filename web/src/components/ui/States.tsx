import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Inbox, RefreshCw, WifiOff } from 'lucide-react';
import { Button } from './Button';

/** Kerangka tabel berkedip saat data sedang dimuat. */
export function TableSkeleton({ rows = 5, columns, label = 'Memuat data…' }: { rows?: number; columns: number; label?: string }) {
  return (
    <div className="skeleton-table" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }, (_, r) => (
        <div className="skeleton-table__row" key={r} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }, (_, c) => (
            <span key={c} className="skeleton" style={{ width: `${60 + ((r + c) % 3) * 15}%` }} />
          ))}
        </div>
      ))}
      <p className="skeleton-table__label">{label}</p>
    </div>
  );
}

export function Skeleton({ width = '100%', height = 14 }: { width?: number | string; height?: number }) {
  return <span className="skeleton" style={{ width, height }} aria-hidden />;
}

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: LucideIcon;
  action?: ReactNode;
}

export function EmptyState({ title, message, icon: Icon = Inbox, action }: EmptyStateProps) {
  return (
    <div className="state">
      <div className="state__icon state__icon--neutral">
        <Icon size={40} aria-hidden />
      </div>
      <h3 className="state__title">{title}</h3>
      <p className="state__message">{message}</p>
      {action}
    </div>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="state" role="alert">
      <div className="state__icon state__icon--error">
        <WifiOff size={40} aria-hidden />
      </div>
      <h3 className="state__title">Gagal memuat data</h3>
      <p className="state__message">{message ?? 'Server tidak dapat dihubungi. Periksa koneksi Anda, lalu coba lagi.'}</p>
      <Button variant="secondary" icon={RefreshCw} onClick={onRetry}>
        Coba Lagi
      </Button>
    </div>
  );
}
