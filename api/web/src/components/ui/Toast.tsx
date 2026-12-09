import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import type { ToastItem } from '../../context/ToastContext';

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info };

export function Toast({ item, onClose }: { item: ToastItem; onClose: () => void }) {
  const Icon = ICONS[item.type];
  return (
    <div className={`toast toast--${item.type}`} role={item.type === 'error' ? 'alert' : 'status'}>
      <Icon size={22} className="toast__icon" aria-hidden />
      <div className="toast__body">
        <p className="toast__title">{item.title}</p>
        {item.message && <p className="toast__message">{item.message}</p>}
      </div>
      <button type="button" className="toast__close" aria-label="Tutup notifikasi" onClick={onClose}>
        <X size={16} aria-hidden />
      </button>
    </div>
  );
}
