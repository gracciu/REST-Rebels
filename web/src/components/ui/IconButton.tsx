import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  /** Teks aksi untuk tooltip dan pembaca layar, mis. "Ubah". */
  label: string;
  tone?: 'default' | 'danger' | 'warning' | 'success';
}

/** Tombol ikon 32×32 untuk kolom Aksi pada tabel. */
export function IconButton({ icon: Icon, label, tone = 'default', className = '', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={`icon-btn icon-btn--${tone} ${className}`.trim()}
      title={label}
      aria-label={label}
      {...rest}
    >
      <Icon size={16} aria-hidden />
    </button>
  );
}
