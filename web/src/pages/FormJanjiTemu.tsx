import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, TableSkeleton } from '../components/ui/States';
import { AppointmentForm } from '../components/appointments/AppointmentForm';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/useToast';
import { appointmentService } from '../services/appointmentService';
import { doctorService } from '../services/doctorService';
import { patientService } from '../services/patientService';
import type { Appointment, AppointmentInput } from '../types/appointment';
import { statusLabel, todayIso } from '../utils/format';
import { toSubmitResult } from '../utils/apiErrors';

interface SupportData {
  patients: Awaited<ReturnType<typeof patientService.getAll>>;
  doctors: Awaited<ReturnType<typeof doctorService.getAll>>;
}

/** Nomor antrean dibuat sistem; API saat ini belum tentu mengembalikannya. */
function queueDetail(a: Appointment) {
  return a.queue_number ? `Nomor antrean ${a.patient_name}: ${a.queue_number}` : a.patient_name;
}

/** Buat Janji Temu (POST) dan Ubah Janji Temu (PUT) — HF-10. */
export function FormJanjiTemu() {
  const { id } = useParams();
  const isEdit = id !== undefined;
  const appointmentId = Number(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Data pendukung form dan janji temu diambil terpisah, agar galat daftar pasien/dokter
  // tidak terbaca sebagai "janji temu tidak ditemukan".
  const supportFetcher = useCallback(async (): Promise<SupportData> => {
    const [patients, doctors] = await Promise.all([patientService.getAll(), doctorService.getAll()]);
    return { patients, doctors };
  }, []);
  const appointmentFetcher = useCallback(
    (): Promise<Appointment | null> => (isEdit ? appointmentService.getById(appointmentId) : Promise.resolve(null)),
    [isEdit, appointmentId],
  );
  const support = useApi(supportFetcher);
  const current = useApi(appointmentFetcher);

  function reload() {
    support.reload();
    current.reload();
  }

  async function handleSubmit(values: AppointmentInput) {
    try {
      if (isEdit) {
        const { data: updated } = await appointmentService.update(appointmentId, values);
        showToast('success', 'Janji temu berhasil diperbarui', queueDetail(updated));
      } else {
        const { data: created } = await appointmentService.create(values);
        showToast('success', 'Janji temu berhasil dibuat', queueDetail(created));
      }
      navigate('/janji-temu');
      return undefined;
    } catch (err) {
      return toSubmitResult(err);
    }
  }

  const title = isEdit ? 'Ubah Janji Temu' : 'Buat Janji Temu';
  const subtitle = 'Daftarkan pasien ke dokter pada tanggal dan waktu kunjungan';

  let content;
  if (current.error?.status === 404) {
    content = (
      <Card className="form-card">
        <EmptyState
          title="Janji temu tidak ditemukan"
          message="Data janji temu mungkin sudah dihapus."
          action={
            <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/janji-temu')}>
              Kembali ke Janji Temu
            </Button>
          }
        />
      </Card>
    );
  } else if (support.error) {
    // Status 0 berarti server tidak dapat dihubungi; pesannya sudah jelas.
    const message =
      support.error.status === 0
        ? support.error.message
        : 'Daftar pasien atau dokter belum dapat dimuat dari server, sehingga form belum dapat dibuka.';
    content = (
      <Card className="form-card">
        <ErrorState message={message} onRetry={reload} />
      </Card>
    );
  } else if (current.error) {
    content = (
      <Card className="form-card">
        <ErrorState message={current.error.message} onRetry={reload} />
      </Card>
    );
  } else if (!support.data || current.data === undefined) {
    content = (
      <Card className="form-card">
        <TableSkeleton rows={4} columns={2} label="Memuat data form…" />
      </Card>
    );
  } else {
    const a = current.data;
    // Pada mode ubah, dokter saat ini tetap ditampilkan meskipun sudah tidak ada di daftar.
    const doctors =
      a && !support.data.doctors.some((d) => d.id === a.doctor_id)
        ? [...support.data.doctors, { id: a.doctor_id, name: a.doctor_name }]
        : support.data.doctors;
    const initialValues: AppointmentInput = a
      ? {
          patient_id: a.patient_id,
          doctor_id: a.doctor_id,
          appointment_date: a.appointment_date,
          appointment_time: a.appointment_time ?? '',
          complaint: a.complaint ?? '',
        }
      : { patient_id: null, doctor_id: null, appointment_date: todayIso(), appointment_time: '', complaint: '' };
    content = (
      <AppointmentForm
        key={a?.id ?? 'baru'}
        mode={isEdit ? 'edit' : 'create'}
        initialValues={initialValues}
        patients={support.data.patients}
        doctors={doctors}
        lockedReason={
          a && a.status !== 'waiting'
            ? `Janji temu ini berstatus ${statusLabel(a.status)}. Fitur ubah data janji temu belum tersedia, jadi data di bawah hanya dapat dilihat.`
            : undefined
        }
        onSubmit={handleSubmit}
        onCancel={() => navigate('/janji-temu')}
      />
    );
  }

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      {content}
    </>
  );
}
