import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { Patient } from '../../types/patient';
import { formatDate } from '../../utils/format';
import { IconButton } from '../ui/IconButton';

interface PatientRowProps {
  patient: Patient;
  onView: (patient: Patient) => void;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

/** Satu baris tabel pasien. Field yang belum dikirim API ditampilkan sebagai "-". */
export function PatientRow({ patient, onView, onEdit, onDelete }: PatientRowProps) {
  return (
    <tr>
      <td className="cell-nowrap hide-tablet">{patient.medical_record_no || '-'}</td>
      <td>
        <span className="cell-main">{patient.name}</span>
        {patient.medical_record_no && <span className="cell-sub show-tablet">{patient.medical_record_no}</span>}
      </td>
      <td className="hide-tablet">{patient.gender || '-'}</td>
      <td className="cell-nowrap hide-tablet">{formatDate(patient.birth_date)}</td>
      <td className="cell-nowrap">{patient.phone || '-'}</td>
      <td>
        <div className="actions">
          <IconButton icon={Eye} label={`Detail ${patient.name}`} onClick={() => onView(patient)} />
          <IconButton icon={Pencil} label={`Ubah ${patient.name}`} onClick={() => onEdit(patient)} />
          <IconButton icon={Trash2} tone="danger" label={`Hapus ${patient.name}`} onClick={() => onDelete(patient)} />
        </div>
      </td>
    </tr>
  );
}
