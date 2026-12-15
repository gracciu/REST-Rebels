import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import { MedicareLogo } from '../ui/MedicareLogo';
import { NAV_ITEMS } from './navItems';
import { useAuth } from '../../context/useAuth';

interface SidebarProps {
  // sidebar terbuka atau tidak (khusus HP)
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <aside className={`sidebar${open ? ' is-open' : ''}`} aria-label="Navigasi utama">
        <div className="sidebar__brand">
          <div className="sidebar__logo">
            <MedicareLogo />
          </div>
          <div className="sidebar__brand-text">
            <span className="sidebar__brand-name">MediCare</span>
            <span className="sidebar__brand-sub">Clinic</span>
          </div>
          <button type="button" className="sidebar__close" aria-label="Tutup menu" onClick={onClose}>
            <X size={20} aria-hidden />
          </button>
        </div>

        <p className="sidebar__section">MENU UTAMA</p>
        <nav className="sidebar__nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              className={({ isActive }) => `sidebar__link${isActive ? ' is-active' : ''}`}
              onClick={onClose}
            >
              <Icon size={20} aria-hidden />
              <span className="sidebar__link-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__avatar" aria-hidden>
            AK
          </div>
          <div className="sidebar__user">
            <span className="sidebar__user-name">{admin?.name}</span>
            <span className="sidebar__user-role">{admin?.role}</span>
          </div>
          <button type="button" className="sidebar__logout" aria-label="Keluar" title="Keluar" onClick={handleLogout}>
            <LogOut size={18} aria-hidden />
          </button>
        </div>
      </aside>
      {open && <div className="sidebar-backdrop" onClick={onClose} aria-hidden />}
    </>
  );
}
