import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AppointmentStatusBadge } from '../components/ui/Badge';
import { QueueNumber } from '../components/ui/QueueNumber';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, Skeleton, TableSkeleton } from '../components/ui/States';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/useToast';
import { patientService } from '../services/patientService';
import { appointmentService } from '../services/appointmentService';
import { ageFrom, formatDate, genderLabel, initials, patientLabel } from '../utils/format';
import { errorMessage } from '../utils/apiErrors';

/** Detail Pasien (HF-05): identitas lengkap + riwayat janji temu. */
export function DetailPasien() {
  const { id } = useParams();
  const patientId = Number(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const patientFetcher = useCallback(() => patientService.getById(patientId), [patientId]);
  const historyFetcher = useCallback(() => appointmentService.getAll({ patient_id: patientId }), [patientId]);
  const patient = useApi(patientFetcher);
  const history = useApi(historyFetcher);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const p = patient.data;

  async function handleDelete() {
    if (!p) return;
    setDeleting(true);
    try {
      await patientService.remove(p.id);
      showToast('success', 'Pasien berhasil dihapus', `Data ${patientLabel(p)} telah dihapus.`);
      navigate('/pasien');
    } catch (err) {
      showToast('error', 'Gagal menghapus pasien', errorMessage(err));
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (patient.error) {
    const notFound = patient.error.status === 404;
    return (
      <>
        <PageHeader title="Detail Pasien" subtitle="Informasi identitas dan riwayat janji temu pasien" />
        <Card>
          {notFound ? (
            <EmptyState
              title="Pasien tidak ditemukan"
              message="Data pasien mungkin sudah dihapus."
              action={
                <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/pasien')}>
                  Kembali ke Data Pasien
                </Button>
              }
            />
          ) : (
            <ErrorState message={patient.error.message} onRetry={patient.reload} />
          )}
        </Card>
      </>
    );
  }

  const age = p ? ageFrom(p.birth_date) : null;
  const info = p
    ? [
        ...(p.nik ? [{ label: 'NIK', value: p.nik }] : []),
        { label: 'Jenis Kelamin', value: genderLabel(p.gender) },
        { label: 'Tanggal Lahir', value: `${formatDate(p.birth_date)}${age !== null ? ` (${age} tahun)` : ''}` },
        { label: 'No. HP', value: p.phone || '-' },
        { label: 'Alamat', value: p.address || '-', wide: true },
        { label: 'Terdaftar pada', value: formatDate(p.created_at) },
      ]
    : [];

  return (
    <>
      <PageHeader
        title="Detail Pasien"
        subtitle="Informasi identitas dan riwayat janji temu pasien"
        actions={
          <>
            <Button variant="secondary" icon={Pencil} disabled={!p} onClick={() => navigate(`/pasien/${patientId}/ubah`)}>
              Ubah Data
            </Button>
            <Button variant="danger" icon={Trash2} disabled={!p} onClick={() => setConfirmOpen(true)}>
              Hapus
            </Button>
          </>
        }
      />

      <div className="patient-detail">
        <Card className="patient-profile">
          {!p ? (
            <div className="patient-profile__head">
              <Skeleton width={60} height={60} />
              <Skeleton width={180} height={20} />
            </div>
          ) : (
            <>
              <div className="patient-profile__head">
                <span className="patient-initials patient-initials--lg" aria-hidden>
                  {initials(p.name)}
                </span>
                <div className="patient-profile__title">
                  <h2>{p.name}</h2>
                  <p>Pasien</p>
                </div>
              </div>
              <dl className="patient-profile__info">
                {info.map((item) => (
                  <div key={item.label} className={item.wide ? 'is-wide' : undefined}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </Card>

        <Card className="card--table patient-history">
          <CardHeader title="Riwayat Janji Temu" />
          {history.error ? (
            <ErrorState message={history.error.message} onRetry={history.reload} />
          ) : !history.data ? (
            <TableSkeleton rows={2} columns={5} label="Memuat riwayat janji temu…" />
          ) : history.data.length === 0 ? (
            <EmptyState title="Belum ada riwayat janji temu" message="Janji temu pasien ini akan tampil di sini." />
          ) : (
            <>
              <div className="table-wrap patient-history__table">
                <table className="table">
                  <thead>
                    <tr>
                      <th className="patient-history__date">Tanggal</th>
                      <th className="patient-history__doctor">Dokter</th>
                      <th className="patient-history__queue">No. Antrean</th>
                      <th>Keluhan</th>
                      <th className="patient-history__status">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.data.map((a) => (
                      <tr key={a.id}>
                        <td className="cell-nowrap">{formatDate(a.appointment_date)}</td>
                        <td>
                          <span className="cell-main">{a.doctor_name}</span>
                          <span className="cell-sub">{a.doctor_specialization}</span>
                        </td>
                        <td>
                          <QueueNumber value={a.queue_number} />
                        </td>
                        <td>
                          <span className="cell-wrap">{a.complaint || '-'}</span>
                        </td>
                        <td>
                          <AppointmentStatusBadge status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Ponsel: daftar riwayat, isi sama dengan tabel. */}
              <ul className="patient-history__list" aria-label="Riwayat janji temu">
                {history.data.map((a) => (
                  <li key={a.id}>
                    <QueueNumber value={a.queue_number} />
                    <span className="cell-main">
                      {formatDate(a.appointment_date)} · {a.doctor_name}
                    </span>
                    <AppointmentStatusBadge status={a.status} />
                    <span className="cell-sub">{a.doctor_specialization}</span>
                    <span className="cell-wrap">{a.complaint || '-'}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus pasien?"
        message={
          p && (
            <>
              <p>
                Data {patientLabel(p)} akan dihapus permanen dan tidak dapat dikembalikan.
              </p>
              <p className="confirm__note">Pasien yang masih memiliki janji temu tidak dapat dihapus.</p>
            </>
          )
        }
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
