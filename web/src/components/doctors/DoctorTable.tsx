import type { Doctor } from '../../types/doctor';
import { initials } from '../../utils/format';
import { DoctorActions, DoctorRow } from './DoctorRow';

interface DoctorTableProps {
  doctors: Doctor[];
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

/**
 * Tabel data dokter (HF-06), kolom mengikuti data API.
 * Lebar dalam persen (Nama 26% · Email 30% · No. HP 18% · No. STR 26% · Aksi 112 px) agar pas tanpa geser;
 * di ponsel tabel menjadi kartu berlabel.
 */
export function DoctorTable({ doctors, onEdit, onDelete }: DoctorTableProps) {
  return (
    <>
      <div className="table-wrap doctor-table">
        <table className="table">
          <thead>
            <tr>
              <th className="doctor-col--name">Nama Dokter</th>
              <th className="doctor-col--email">Email</th>
              <th className="doctor-col--phone">No. HP</th>
              <th className="doctor-col--str">No. STR</th>
              <th className="doctor-col--actions">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <DoctorRow key={d.id} doctor={d} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Ponsel: kartu berlabel; email selebar kartu, No. HP dan No. STR berdampingan. */}
      <ul className="patient-cards doctor-cards" aria-label="Daftar dokter">
        {doctors.map((d) => (
          <li key={d.id} className="patient-card">
            <span className="patient-initials" aria-hidden>
              {initials(d.name)}
            </span>
            <span className="patient-card__name">{d.name}</span>
            <DoctorActions doctor={d} onEdit={onEdit} onDelete={onDelete} />
            <dl className="patient-card__info">
              <div className="is-wide">
                <dt>Email</dt>
                <dd>{d.email}</dd>
              </div>
              <div>
                <dt>No. HP</dt>
                <dd>{d.phone || '-'}</dd>
              </div>
              <div>
                <dt>No. STR</dt>
                <dd>{d.str_number}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
