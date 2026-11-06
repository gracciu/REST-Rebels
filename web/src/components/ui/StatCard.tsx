import type { LucideIcon } from 'lucide-react';

export type StatTone = 'primary' | 'success' | 'warning' | 'error';

interface StatCardProps {
  icon: LucideIcon;
  tone: StatTone;
  label: string;
  value: number | string;
  caption: string;
}

/** Kartu statistik Dashboard (ikon, label, nilai besar, keterangan). */
export function StatCard({ icon: Icon, tone, label, value, caption }: StatCardProps) {
  return (
    <div className="card stat-card">
      <div className="stat-card__top">
        <div className={`stat-card__icon stat-card__icon--${tone}`}>
          <Icon size={24} aria-hidden />
        </div>
        <div className="stat-card__text">
          <p className="stat-card__label">{label}</p>
          <p className="stat-card__value">{value}</p>
        </div>
      </div>
      <p className="stat-card__caption">{caption}</p>
    </div>
  );
}
