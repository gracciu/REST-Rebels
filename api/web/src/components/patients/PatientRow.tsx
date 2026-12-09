import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { Patient } from '../../types/patient';
import { formatDate, genderLabel, initials } from '../../utils/format';
import { IconButton } from '../ui/IconButton';

interface PatientRowProps {
  patient: Patient;
  onView: (patient: Patient) => void;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

/** Tombol Detail, Ubah, dan Hapus untuk satu pasien (dipakai di tabel dan kartu ponsel). */
export function PatientActions({ patient, onView, onEdit, onDelete }: PatientRowProps) {
  return (
    <div className="actions">
      <IconButton icon={Eye} label={`Detail ${patient.name}`} tip="Detail" onClick={() => onView(patient)} />
      <IconButton icon={Pencil} label={`Ubah ${patient.name}`} tip="Ubah" onClick={() => onEdit(patient)} />
      <IconButton icon={Trash2} tone="danger" label={`Hapus ${patient.name}`} tip="Hapus" onClick={() => onDelete(patient)} />
    </div>
  );
}

/** Nama pasien dengan inisial. Nama panjang dipotong dengan elipsis; nama lengkap ada di tooltip. */
export function PatientName({ name }: { name: string }) {
  return (
    <div className="patient-name">
      <span className="patient-initials" aria-hidden>
        {initials(name)}
      </span>
      <span className="patient-name__text" title={name}>
        {name}
      </span>
    </div>
  );
}

/** Satu baris tabel pasien. Field yang belum dikirim API ditampilkan sebagai "-". */
export function PatientRow({ patient, onView, onEdit, onDelete }: PatientRowProps) {
  return (
    <tr>
      <td>
        <PatientName name={patient.name} />
      </td>
      <td className="patient-col--extra cell-nowrap">{genderLabel(patient.gender)}</td>
      <td className="patient-col--extra cell-nowrap">{formatDate(patient.birth_date)}</td>
      <td className="cell-nowrap">{patient.phone || '-'}</td>
      <td>
        <PatientActions patient={patient} onView={onView} onEdit={onEdit} onDelete={onDelete} />
      </td>
    </tr>
  );
}
