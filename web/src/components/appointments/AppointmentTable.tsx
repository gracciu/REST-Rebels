import type { Appointment } from '../../types/appointment';
import { AppointmentRow } from './AppointmentRow';

interface AppointmentTableProps {
  appointments: Appointment[];
  onEdit: (appointment: Appointment) => void;
  onCancel: (appointment: Appointment) => void;
}

/** Tabel janji temu (HF-09). */
export function AppointmentTable({ appointments, onEdit, onCancel }: AppointmentTableProps) {
  return (
    <div className="table-wrap">
      <table className="table table--tall">
        <thead>
          <tr>
            <th style={{ width: 80 }}>No.</th>
            <th style={{ width: 130 }}>Tanggal</th>
            <th style={{ width: 188 }}>Pasien</th>
            <th style={{ width: 217 }}>Dokter</th>
            <th style={{ width: 246 }}>Keluhan</th>
            <th style={{ width: 145 }}>Status</th>
            <th style={{ width: 122 }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <AppointmentRow key={a.id} appointment={a} onEdit={onEdit} onCancel={onCancel} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
