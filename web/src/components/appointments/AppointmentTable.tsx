import type { Appointment } from '../../types/appointment';
import { formatDate } from '../../utils/format';
import { AppointmentStatusBadge } from '../ui/Badge';
import { QueueNumber } from '../ui/QueueNumber';
import { AppointmentActions, AppointmentRow } from './AppointmentRow';
import { hasActions } from './appointmentActions';

interface AppointmentTableProps {
  appointments: Appointment[];
  onEdit: (appointment: Appointment) => void;
  onCancel: (appointment: Appointment) => void;
}

/**
 * Tabel janji temu (HF-09): No. 84 · Tanggal 120 · Pasien 18% · Dokter 19% · Keluhan sisa · Status 136 · Aksi 112.
 * Di ponsel tabel menjadi kartu.
 */
export function AppointmentTable({ appointments, onEdit, onCancel }: AppointmentTableProps) {
  return (
    <>
      <div className="table-wrap appointment-table">
        <table className="table">
          <thead>
            <tr>
              <th className="appointment-col--no">No.</th>
              <th className="appointment-col--date">Tanggal</th>
              <th className="appointment-col--patient">Pasien</th>
              <th className="appointment-col--doctor">Dokter</th>
              <th>Keluhan</th>
              <th className="appointment-col--status">Status</th>
              <th className="appointment-col--actions">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <AppointmentRow key={a.id} appointment={a} onEdit={onEdit} onCancel={onCancel} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Ponsel: nomor, nama, status; lalu dokter, tanggal, keluhan; aksi di bawah. */}
      <ul className="appointment-cards" aria-label="Daftar janji temu">
        {appointments.map((a) => (
          <li key={a.id} className="appointment-card">
            <QueueNumber value={a.queue_number} />
            <span className="cell-main appointment-card__name">{a.patient_name}</span>
            <AppointmentStatusBadge status={a.status} />
            <div className="appointment-card__meta">
              <p>
                {a.doctor_name}
                {a.doctor_specialization ? ` · ${a.doctor_specialization}` : ''}
              </p>
              <p>{formatDate(a.appointment_date)}</p>
              <p className="cell-clamp2">{a.complaint || '-'}</p>
            </div>
            {hasActions(a) && (
              <div className="appointment-card__foot">
                <AppointmentActions appointment={a} onEdit={onEdit} onCancel={onCancel} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
