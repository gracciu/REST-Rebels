import type { Patient } from '../../types/patient';
import { PatientRow } from './PatientRow';

interface PatientTableProps {
  patients: Patient[];
  onView: (patient: Patient) => void;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

/**
 * Tabel data pasien (kolom sesuai desain HF-02; di tablet kolom diringkas sesuai HF-18).
 * Kolom NIK tidak ditampilkan karena REST API tidak menyimpannya; keputusan finalnya menunggu usulan D-11.
 */
export function PatientTable({ patients, onView, onEdit, onDelete }: PatientTableProps) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {/* Lebar mengikuti HF-02; kolom nama memakai ruang kolom NIK yang tidak ditampilkan. */}
            <th className="hide-tablet" style={{ width: 147 }}>No. RM</th>
            <th style={{ width: 427 }}>
              <span className="hide-tablet">Nama Pasien</span>
              <span className="show-tablet">Pasien</span>
            </th>
            <th className="hide-tablet" style={{ width: 63 }}>JK</th>
            <th className="hide-tablet" style={{ width: 147 }}>Tgl. Lahir</th>
            <th style={{ width: 175 }}>No. HP</th>
            <th style={{ width: 168 }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <PatientRow key={p.id} patient={p} onView={onView} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
