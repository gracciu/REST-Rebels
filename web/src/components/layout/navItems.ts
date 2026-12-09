import type { LucideIcon } from 'lucide-react';
import { CalendarCheck, LayoutDashboard, ListOrdered, Stethoscope, Users } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

/** Menu sidebar — urutan dan ikon sesuai desain Hi-Fi. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/pasien', label: 'Data Pasien', icon: Users },
  { to: '/dokter', label: 'Data Dokter', icon: Stethoscope },
  { to: '/janji-temu', label: 'Janji Temu', icon: CalendarCheck },
  { to: '/antrean', label: 'Antrean', icon: ListOrdered },
];
