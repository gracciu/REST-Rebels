import type { LucideIcon } from 'lucide-react';

export type StatTone = 'primary' | 'success' | 'warning' | 'error';

interface StatCardProps {
  icon: LucideIcon;
  tone: StatTone;
  label: string;
  value: number | string;
  caption: string;
  /** Kartu navy yang ditonjolkan (Antrean Hari Ini). */
  highlight?: boolean;
}

const RINGS = [
  { r: 149, opacity: 0.08 },
  { r: 117, opacity: 0.11 },
  { r: 85, opacity: 0.14 },
];

/** Kartu statistik Dashboard (ikon, label, nilai, keterangan). */
export function StatCard({ icon: Icon, tone, label, value, caption, highlight = false }: StatCardProps) {
  return (
    <div className={`card stat-card${highlight ? ' stat-card--highlight' : ''}`}>
      {highlight && (
        <svg className="stat-card__rings" viewBox="0 0 300 300" aria-hidden>
          {RINGS.map(({ r, opacity }) => (
            <circle key={r} cx="150" cy="150" r={r} strokeOpacity={opacity} strokeWidth="1.2" />
          ))}
        </svg>
      )}
      <div className="stat-card__top">
        <div className={`stat-card__icon stat-card__icon--${tone}`}>
          <Icon size={highlight ? 22 : 20} aria-hidden />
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
