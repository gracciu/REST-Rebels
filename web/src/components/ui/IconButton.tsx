import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  /** Teks aksi untuk tooltip bergaya dan pembaca layar, mis. "Ubah". */
  label: string;
  /** Teks tooltip yang lebih ringkas, mis. "Ubah". Bawaan: sama dengan label. */
  tip?: string;
  tone?: 'default' | 'danger' | 'warning' | 'success';
}

/** Tombol ikon 36×36 (44×44 di layar sentuh) untuk kolom Aksi pada tabel. */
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
