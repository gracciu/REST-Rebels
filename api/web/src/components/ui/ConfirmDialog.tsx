import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Trash2, X } from 'lucide-react';
import { Modal } from './Modal';
import { Button, type ButtonVariant } from './Button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  confirmVariant?: ButtonVariant;
  icon?: LucideIcon;
  tone?: 'error' | 'warning' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Dialog konfirmasi sebelum aksi yang tidak bisa dibatalkan (hapus, batalkan janji temu). */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Ya, Hapus',
  confirmVariant = 'danger',
  icon: Icon = Trash2,
  tone = 'error',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} width={460} busy={loading} labelledBy="confirm-title">
      <div className="confirm">
        <div className="confirm__header">
          <h2 id="confirm-title" className="confirm__title">
            {title}
          </h2>
          <button type="button" className="modal__close" aria-label="Tutup" onClick={onCancel} disabled={loading}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="confirm__row">
          <div className={`confirm__icon confirm__icon--${tone}`}>
            <Icon size={20} aria-hidden />
          </div>
          <div className="confirm__message">{message}</div>
        </div>
      </div>
      <div className="confirm__actions">
        {/* Fokus awal ke Batal (pilihan aman): Enter tidak langsung menjalankan aksi yang tidak bisa dibatalkan. */}
        <Button variant="secondary" onClick={onCancel} disabled={loading} data-autofocus>
          Batal
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
