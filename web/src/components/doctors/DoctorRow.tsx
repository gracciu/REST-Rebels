import { Pencil, Trash2 } from 'lucide-react';
import type { Doctor } from '../../types/doctor';
import { initials } from '../../utils/format';
import { IconButton } from '../ui/IconButton';

interface DoctorRowProps {
  doctor: Doctor;
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

/** Tombol Ubah dan Hapus untuk satu dokter (dipakai di tabel dan kartu ponsel). */
export function DoctorActions({ doctor, onEdit, onDelete }: DoctorRowProps) {
  return (
    <div className="actions">
      <IconButton icon={Pencil} label={`Ubah ${doctor.name}`} tip="Ubah" onClick={() => onEdit(doctor)} />
      <IconButton icon={Trash2} tone="danger" label={`Hapus ${doctor.name}`} tip="Hapus" onClick={() => onDelete(doctor)} />
    </div>
  );
}

export function DoctorRow({ doctor, onEdit, onDelete }: DoctorRowProps) {
  return (
    <tr>
      <td>
        <div className="patient-name">
          <span className="patient-initials" aria-hidden>
            {initials(doctor.name)}
          </span>
          <span className="patient-name__text" title={doctor.name}>
            {doctor.name}
          </span>
        </div>
      </td>
      <td>
        {/* Email panjang dipotong; email lengkap ada di tooltip. */}
        <span className="cell-ellipsis" title={doctor.email}>
          {doctor.email}
        </span>
      </td>
      <td className="cell-nowrap">{doctor.phone || '-'}</td>
      <td className="cell-nowrap">{doctor.str_number}</td>
      <td>
        <DoctorActions doctor={doctor} onEdit={onEdit} onDelete={onDelete} />
      </td>
    </tr>
  );
}
