import type { Doctor } from '../../types/doctor';
import { DoctorRow } from './DoctorRow';

interface DoctorTableProps {
  doctors: Doctor[];
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

/** Tabel data dokter (HF-06), kolom mengikuti data API. */
export function DoctorTable({ doctors, onEdit, onDelete }: DoctorTableProps) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th style={{ width: 280 }}>Nama Dokter</th>
            <th style={{ width: 300 }}>Email</th>
            <th style={{ width: 170 }}>No. HP</th>
            <th style={{ width: 218 }}>No. STR</th>
            <th style={{ width: 160 }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {doctors.map((d) => (
            <DoctorRow key={d.id} doctor={d} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
