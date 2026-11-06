import { Pencil, Trash2 } from 'lucide-react';
import type { Doctor } from '../../types/doctor';
import { IconButton } from '../ui/IconButton';

interface DoctorRowProps {
  doctor: Doctor;
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

export function DoctorRow({ doctor, onEdit, onDelete }: DoctorRowProps) {
  return (
    <tr>
      <td>{doctor.name}</td>
      <td>{doctor.email}</td>
      <td className="cell-nowrap">{doctor.phone || '-'}</td>
      <td className="cell-nowrap">{doctor.str_number}</td>
      <td>
        <div className="actions">
          <IconButton icon={Pencil} label={`Ubah ${doctor.name}`} onClick={() => onEdit(doctor)} />
          <IconButton icon={Trash2} tone="danger" label={`Hapus ${doctor.name}`} onClick={() => onDelete(doctor)} />
        </div>
      </td>
    </tr>
  );
}
