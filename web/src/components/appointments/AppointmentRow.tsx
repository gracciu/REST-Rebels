import { CircleX, Pencil } from 'lucide-react';
import type { Appointment } from '../../types/appointment';
import { formatDate } from '../../utils/format';
import { AppointmentStatusBadge } from '../ui/Badge';
import { IconButton } from '../ui/IconButton';
import { QueueNumber } from '../ui/QueueNumber';

interface AppointmentRowProps {
  appointment: Appointment;
  onEdit: (appointment: Appointment) => void;
  onCancel: (appointment: Appointment) => void;
}

/**
 * Baris janji temu, aksi mengikuti HF-09.
 * Ubah: hanya Menunggu. Batalkan: Menunggu/Dipanggil. Status lain tanpa aksi.
 */
export function AppointmentRow({ appointment: a, onEdit, onCancel }: AppointmentRowProps) {
  const canEdit = a.status === 'waiting';
  const canCancel = a.status === 'waiting' || a.status === 'called';
  return (
    <tr>
      <td>
        <QueueNumber value={a.queue_number} />
      </td>
      <td className="cell-nowrap">{formatDate(a.appointment_date)}</td>
      <td>
        <span className="cell-main">{a.patient_name}</span>
        <span className="cell-sub">{a.medical_record_no}</span>
      </td>
      <td>
        <span className="cell-main">{a.doctor_name}</span>
        <span className="cell-sub">{a.doctor_specialization}</span>
      </td>
      <td>
        <span className="cell-truncate" title={a.complaint ?? undefined}>
          {a.complaint || '-'}
        </span>
      </td>
      <td>
        <AppointmentStatusBadge status={a.status} />
      </td>
      <td>
        {canEdit || canCancel ? (
          <div className="actions">
            {canEdit && <IconButton icon={Pencil} label={`Ubah janji temu ${a.patient_name}`} onClick={() => onEdit(a)} />}
            {canCancel && (
              <IconButton
                icon={CircleX}
                tone="danger"
                label={`Batalkan janji temu ${a.patient_name}`}
                onClick={() => onCancel(a)}
              />
            )}
          </div>
        ) : (
          <span className="cell-muted" aria-label="Tidak ada aksi">
            —
          </span>
        )}
      </td>
    </tr>
  );
}
