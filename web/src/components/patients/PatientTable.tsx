import type { Patient } from '../../types/patient';
import { formatDate, genderLabel, initials } from '../../utils/format';
import { PatientActions, PatientRow } from './PatientRow';

interface PatientTableProps {
  patients: Patient[];
  onView: (patient: Patient) => void;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

/**
 * Tabel data pasien: Nama 28%, kolom lain masing-masing 18%, semua rata kiri.
 * Di bawah 1100 px Jenis Kelamin dan Tanggal Lahir disembunyikan; di ponsel tabel menjadi kartu berlabel.
 * Kolom NIK tidak ditampilkan karena REST API tidak menyimpannya; keputusan finalnya menunggu usulan D-11.
 */
export function PatientTable({ patients, onView, onEdit, onDelete }: PatientTableProps) {
  return (
    <>
      <div className="table-wrap patient-table">
        <table className="table">
          <thead>
            <tr>
              <th className="patient-col--name">Nama Pasien</th>
              <th className="patient-col--extra">Jenis Kelamin</th>
              <th className="patient-col--extra">Tanggal Lahir</th>
              <th className="patient-col--phone">No. HP</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <PatientRow key={p.id} patient={p} onView={onView} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Ponsel: kartu berlabel, isi sama dengan tabel. */}
      <ul className="patient-cards" aria-label="Daftar pasien">
        {patients.map((p) => (
          <li key={p.id} className="patient-card">
            <span className="patient-initials" aria-hidden>
              {initials(p.name)}
            </span>
            <span className="patient-card__name">{p.name}</span>
            <PatientActions patient={p} onView={onView} onEdit={onEdit} onDelete={onDelete} />
            <dl className="patient-card__info">
              <div>
                <dt>Jenis Kelamin</dt>
                <dd>{genderLabel(p.gender)}</dd>
              </div>
              <div>
                <dt>Tanggal Lahir</dt>
                <dd>{formatDate(p.birth_date)}</dd>
              </div>
              <div>
                <dt>No. HP</dt>
                <dd>{p.phone || '-'}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
