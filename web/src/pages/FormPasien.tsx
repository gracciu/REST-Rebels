import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, TableSkeleton } from '../components/ui/States';
import { PatientForm } from '../components/patients/PatientForm';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/useToast';
import { patientService } from '../services/patientService';
import type { Patient, PatientInput } from '../types/patient';
import type { SubmitResult } from '../types/form';
import { toSubmitResult } from '../utils/apiErrors';
import { patientLabel } from '../utils/format';

const EMPTY_PATIENT: PatientInput = { name: '', gender: '', birth_date: '', phone: '', address: '' };

function toInput(p: Patient): PatientInput {
  return {
    name: p.name,
    gender: p.gender ?? '',
    birth_date: p.birth_date ?? '',
    phone: p.phone ?? '',
    address: p.address ?? '',
  };
}

/** Tambah Pasien (POST) dan Ubah Data Pasien (PUT) — HF-03/HF-04. */
export function FormPasien() {
  const { id } = useParams();
  const isEdit = id !== undefined;
  const patientId = Number(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  async function handleCreate(values: PatientInput) {
    try {
      // Respons sukses tidak selalu berisi data, jadi pesan memakai isian form.
      // Halaman daftar mengambil ulang data dari API saat dibuka.
      const { data } = await patientService.create(values);
      const name = values.name.trim();
      showToast(
        'success',
        'Pasien berhasil ditambahkan',
        data?.medical_record_no ? `${name} tersimpan dengan No. RM ${data.medical_record_no}` : `${name} tersimpan`,
      );
      navigate('/pasien');
      return undefined;
    } catch (err) {
      return toSubmitResult(err);
    }
  }

  async function handleUpdate(values: PatientInput) {
    try {
      const { data } = await patientService.update(patientId, values);
      showToast('success', 'Data pasien berhasil diperbarui', patientLabel(data ?? { name: values.name.trim() }));
      navigate(`/pasien/${patientId}`);
      return undefined;
    } catch (err) {
      return toSubmitResult(err);
    }
  }

  return (
    <>
      <PageHeader
        title={isEdit ? 'Ubah Data Pasien' : 'Tambah Pasien'}
        subtitle="Lengkapi identitas pasien. Kolom bertanda * wajib diisi."
      />
      {isEdit ? (
        <EditPatient id={patientId} onSubmit={handleUpdate} onCancel={() => navigate(-1)} />
      ) : (
        <PatientForm mode="create" initialValues={EMPTY_PATIENT} onSubmit={handleCreate} onCancel={() => navigate('/pasien')} />
      )}
    </>
  );
}

interface EditPatientProps {
  id: number;
  onSubmit: (values: PatientInput) => Promise<SubmitResult | undefined>;
  onCancel: () => void;
}

function EditPatient({ id, onSubmit, onCancel }: EditPatientProps) {
  const navigate = useNavigate();
  const fetcher = useCallback(() => patientService.getById(id), [id]);
  const { data, error, reload } = useApi(fetcher);

  if (error?.status === 404 || Number.isNaN(id)) {
    return (
      <Card className="form-card">
        <EmptyState
          title="Pasien tidak ditemukan"
          message="Data pasien mungkin sudah dihapus."
          action={
            <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/pasien')}>
              Kembali ke Data Pasien
            </Button>
          }
        />
      </Card>
    );
  }
  if (error) {
    return (
      <Card className="form-card">
        <ErrorState message={error.message} onRetry={reload} />
      </Card>
    );
  }
  if (!data) {
    return (
      <Card className="form-card">
        <TableSkeleton rows={4} columns={2} label="Memuat data pasien…" />
      </Card>
    );
  }
  return (
    <PatientForm
      key={data.id}
      mode="edit"
      initialValues={toInput(data)}
      medicalRecordNo={data.medical_record_no ?? undefined}
      onSubmit={onSubmit}
      onCancel={onCancel}
    />
  );
}
