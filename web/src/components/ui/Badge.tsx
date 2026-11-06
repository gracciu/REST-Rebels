import type { ReactNode } from 'react';
import type { AppointmentStatus } from '../../types/appointment';
import { STATUS_LABEL } from '../../utils/format';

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

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>;
}

export function ActiveBadge({ active }: { active: boolean }) {
  return <Badge tone={active ? 'success' : 'neutral'}>{active ? 'Aktif' : 'Nonaktif'}</Badge>;
}
