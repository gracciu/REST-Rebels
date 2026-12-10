import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  // teks untuk tooltip dan screen reader
  label: string;
  // teks tooltip versi pendek (default sama dengan label)
  tip?: string;
  tone?: 'default' | 'danger' | 'warning' | 'success';
}

// Tombol ikon untuk kolom Aksi di tabel
export function IconButton({ icon: Icon, label, tip, tone = 'default', className = '', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={`icon-btn icon-btn--${tone} ${className}`.trim()}
      data-tip={tip ?? label}
      aria-label={label}
      {...rest}
    >
      <Icon size={16} aria-hidden />
    </button>
  );
}
