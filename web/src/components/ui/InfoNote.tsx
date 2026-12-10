import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Info } from 'lucide-react';

// Kotak info warna biru muda
export function InfoNote({ icon: Icon = Info, children }: { icon?: LucideIcon; children: ReactNode }) {
  return (
    <div className="info-note">
      <Icon size={18} aria-hidden />
      <p>{children}</p>
    </div>
  );
}
