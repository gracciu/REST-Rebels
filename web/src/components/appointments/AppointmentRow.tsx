import { CircleX, Pencil } from 'lucide-react';
import type { Appointment } from '../../types/appointment';
import { formatDate } from '../../utils/format';
import { AppointmentStatusBadge } from '../ui/Badge';
import { IconButton } from '../ui/IconButton';
import { QueueNumber } from '../ui/QueueNumber';
import { canCancel, canEdit, hasActions } from './appointmentActions';

interface AppointmentRowProps {
  appointment: Appointment;
  onEdit: (appointment: Appointment) => void;
  onCancel: (appointment: Appointment) => void;
}

/** Tombol Ubah dan Batalkan untuk satu janji temu (dipakai di tabel dan kartu ponsel). */
export function AppointmentActions({ appointment: a, onEdit, onCancel }: AppointmentRowProps) {
  return (
    <div className="actions">
      {canEdit(a) && (
        <IconButton icon={Pencil} label={`Ubah janji temu ${a.patient_name}`} tip="Ubah" onClick={() => onEdit(a)} />
      )}
      {canCancel(a) && (
        <IconButton
          icon={CircleX}
          tone="danger"
          label={`Batalkan janji temu ${a.patient_name}`}
          tip="Batalkan"
          onClick={() => onCancel(a)}
        />
      )}
    </div>
  );
}

/** Baris tabel janji temu. Di bawah 1200 px tanggal pindah ke bawah nama pasien. */
export function AppointmentRow({ appointment: a, onEdit, onCancel }: AppointmentRowProps) {
  return (
    <tr>
      <td>
        <QueueNumber value={a.queue_number} />
      </td>
      <td className="cell-nowrap appointment-col--date">{formatDate(a.appointment_date)}</td>
      <td>
        <span className="cell-main cell-ellipsis" title={a.patient_name}>
          {a.patient_name}
        </span>
        <span className="cell-sub appointment-subdate">{formatDate(a.appointment_date)}</span>
      </td>
      <td>
        <span className="cell-main cell-ellipsis">{a.doctor_name}</span>
        <span className="cell-sub cell-ellipsis">{a.doctor_specialization}</span>
      </td>
      <td>
        {/* Keluhan maksimal dua baris; isi lengkap di tooltip. */}
        <span className="cell-clamp2" title={a.complaint ?? undefined}>
          {a.complaint || '-'}
        </span>
      </td>
      <td>
        <AppointmentStatusBadge status={a.status} />
      </td>
      <td>
        {hasActions(a) ? (
          <AppointmentActions appointment={a} onEdit={onEdit} onCancel={onCancel} />
        ) : (
          <span className="cell-muted cell-noaction" aria-label="Tidak ada aksi">
            —
          </span>
        )}
      </td>
    </tr>
  );
}
