import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, Menu } from 'lucide-react';
import { formatLongDate } from '../../utils/format';

export interface Crumb {
  label: string;
  to?: string;
}

interface TopbarProps {
  crumbs: Crumb[];
  onMenuClick: () => void;
}

/** Bar atas: breadcrumb di kiri, tanggal hari ini di kanan. */
export function Topbar({ crumbs, onMenuClick }: TopbarProps) {
  return (
    <header className="topbar">
      <button type="button" className="topbar__menu" aria-label="Buka menu" onClick={onMenuClick}>
        <Menu size={22} aria-hidden />
      </button>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb__root">
          MediCare Clinic
        </Link>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={`${c.label}-${i}`} className="breadcrumb__item">
              <ChevronRight size={16} aria-hidden className="breadcrumb__sep" />
              {c.to && !last ? (
                <Link to={c.to} className="breadcrumb__link">
                  {c.label}
                </Link>
              ) : (
                <span className={last ? 'breadcrumb__current' : 'breadcrumb__link'} aria-current={last ? 'page' : undefined}>
                  {c.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>
      <div className="topbar__date">
        <Calendar size={18} aria-hidden />
        <span>{formatLongDate()}</span>
      </div>
    </header>
  );
}
