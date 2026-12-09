import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, Menu } from 'lucide-react';
import { formatLongDate } from '../../utils/format';
import { ThemeToggle } from './ThemeToggle';

export interface Crumb {
  label: string;
  to?: string;
}

interface TopbarProps {
  crumbs: Crumb[];
  onMenuClick: () => void;
}

/** Bar atas: breadcrumb di kiri, tanggal hari ini dan tombol tema di kanan. Di ponsel: tombol menu + judul halaman. */
export function Topbar({ crumbs, onMenuClick }: TopbarProps) {
  const pageTitle = crumbs.length > 0 ? crumbs[crumbs.length - 1].label : 'MediCare Clinic';

  return (
    <header className="topbar">
      <button type="button" className="topbar__menu" aria-label="Buka menu" onClick={onMenuClick}>
        <Menu size={22} aria-hidden />
      </button>
      <span className="topbar__title" aria-hidden>
        {pageTitle}
      </span>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb__root">
          MediCare Clinic
        </Link>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={`${c.label}-${i}`} className="breadcrumb__item">
              <ChevronRight size={14} aria-hidden className="breadcrumb__sep" />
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
        <Calendar size={16} aria-hidden />
        <span>{formatLongDate()}</span>
      </div>
      <ThemeToggle />
    </header>
  );
}
