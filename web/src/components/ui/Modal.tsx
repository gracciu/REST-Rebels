import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  width?: number;
  footer?: ReactNode;
  children: ReactNode;
  /** Mencegah menutup modal saat proses simpan berjalan. */
  busy?: boolean;
  labelledBy?: string;
}

/** Modal dengan overlay gelap; tertutup dengan Esc atau klik di luar. */
export function Modal({ open, title, onClose, width = 520, footer, children, busy = false, labelledBy }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  // Saat dibuka: ingat tombol pemicu, lalu fokus ke elemen bertanda data-autofocus (bila ada).
  // Saat ditutup: fokus kembali ke tombol pemicu (bila tombol itu masih ada di halaman).
  // Efek terpisah yang hanya bergantung pada `open`, agar perubahan `busy` tidak memindahkan fokus.
  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      if (trigger?.isConnected) trigger.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, busy, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy ?? (title ? 'modal-title' : undefined)}
        style={{ maxWidth: width }}
      >
        {title && (
          <div className="modal__header">
            <h2 id="modal-title" className="modal__title">
              {title}
            </h2>
            <button type="button" className="modal__close" aria-label="Tutup" onClick={onClose} disabled={busy}>
              <X size={20} aria-hidden />
            </button>
          </div>
        )}
        {children}
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
