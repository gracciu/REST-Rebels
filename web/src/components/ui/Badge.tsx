import type { ReactNode } from 'react';
import type { AppointmentStatus } from '../../types/appointment';
import { statusLabel } from '../../utils/format';

export type BadgeTone = 'warning' | 'info' | 'success' | 'neutral' | 'error';

interface BadgeProps {
  tone: BadgeTone;
  children: ReactNode;
  dot?: boolean;
}

/** Badge status berbentuk pil dengan titik warna. */
export function Badge({ tone, children, dot = true }: BadgeProps) {
  return (
    <span className={`badge badge--${tone}`}>
      {dot && <span className="badge__dot" aria-hidden />}
      {children}
    </span>
  );
}

const STATUS_TONE: Record<AppointmentStatus, BadgeTone> = {
  waiting: 'warning',
  called: 'info',
  done: 'success',
  cancelled: 'neutral',
};

/** Status di luar daftar Web ditampilkan dengan teks asli dari API dan warna netral. */
export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const tone = (STATUS_TONE as Record<string, BadgeTone>)[status] ?? 'neutral';
  return <Badge tone={tone}>{statusLabel(status)}</Badge>;
}

export function ActiveBadge({ active }: { active: boolean }) {
  return <Badge tone={active ? 'success' : 'neutral'}>{active ? 'Aktif' : 'Nonaktif'}</Badge>;
}
