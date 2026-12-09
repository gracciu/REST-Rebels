import { useState, type FormEvent } from 'react';
import { CalendarCheck, Check, Ticket } from 'lucide-react';
import type { AppointmentInput } from '../../types/appointment';
import type { Doctor } from '../../types/doctor';
import type { Patient } from '../../types/patient';
import { hasErrors, validateAppointment, type FieldErrors } from '../../utils/validators';
import { todayIso } from '../../utils/format';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { DateInput } from '../ui/DateInput';
import { FormField } from '../ui/FormField';
import { describedBy } from '../../utils/aria';
import { InfoNote } from '../ui/InfoNote';
import { Alert } from '../ui/Alert';
import { Select } from '../ui/Select';
import { SearchSelect } from '../ui/SearchSelect';
import type { SubmitResult } from '../../types/form';

interface AppointmentFormProps {
  mode: 'create' | 'edit';
  initialValues: AppointmentInput;
  patients: Patient[];
  /** Dokter dari API (ditambah dokter saat ini pada mode ubah). */
  doctors: Pick<Doctor, 'id' | 'name'>[];
  /** Pesan bila form tidak boleh diubah (mis. status bukan Menunggu). */
  lockedReason?: string;
  onSubmit: (values: AppointmentInput) => Promise<SubmitResult | undefined>;
  onCancel: () => void;
}

/** Form janji temu (HF-10). Nomor antrean dan status ditentukan sistem, bukan diisi di form. */
export function AppointmentForm({
  mode,
  initialValues,
  patients,
  doctors,
  lockedReason,
  onSubmit,
  onCancel,
}: AppointmentFormProps) {
  const [values, setValues] = useState<AppointmentInput>(initialValues);
  const [errors, setErrors] = useState<FieldErrors<AppointmentInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const locked = Boolean(lockedReason);

  function update<K extends keyof AppointmentInput>(key: K, value: AppointmentInput[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (locked) return;
    setFormError(null);
    // Pada mode ubah, tanggal lama boleh dipertahankan meskipun sudah lewat.
    const clientErrors = validateAppointment(values, {
      allowPastDate: mode === 'edit' && values.appointment_date === initialValues.appointment_date,
    });
    if (hasErrors(clientErrors)) {
      setErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    const result = await onSubmit(values);
    setSubmitting(false);
    if (result) {
      setErrors((result.fieldErrors ?? {}) as FieldErrors<AppointmentInput>);
      if (result.message) setFormError(result.message);
    }
  }

  // Opsi pasien hanya nama (No. RM tidak ditampilkan di Web).
  const patientOptions = patients.map((p) => ({
    value: p.id,
    label: p.name,
    keywords: p.nik ?? undefined,
  }));

  return (
    <Card className="form-card form-card--sectioned">
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-section">
          <div className="form-section__intro">
            <span className="form-section__icon" aria-hidden>
              <CalendarCheck size={20} />
            </span>
            <h2 className="text-heading-card">Data Janji Temu</h2>
            <p>Daftarkan pasien ke dokter pada tanggal dan waktu kunjungan.</p>
            <InfoNote icon={Ticket}>Nomor antrean dan status ditentukan otomatis oleh sistem.</InfoNote>
          </div>

          <div className="form-grid">
            {lockedReason && <Alert message={lockedReason} />}
            {formError && <Alert message={formError} />}

            <FormField id="patient_id" label="Nama Pasien" required hint="Ketik untuk mencari pasien" error={errors.patient_id}>
              <SearchSelect
                id="patient_id"
                options={patientOptions}
                value={values.patient_id}
                onChange={(v) => update('patient_id', v)}
                placeholder="Pilih pasien"
                disabled={locked}
                invalid={Boolean(errors.patient_id)}
                describedById={errors.patient_id ? 'patient_id-error' : 'patient_id-hint'}
                emptyText="Pasien tidak ditemukan"
              />
            </FormField>

            <FormField id="doctor_id" label="Nama Dokter" required error={errors.doctor_id}>
              <Select
                id="doctor_id"
                value={values.doctor_id ?? ''}
                disabled={locked}
                onChange={(e) => update('doctor_id', e.target.value ? Number(e.target.value) : null)}
                {...describedBy('doctor_id', errors.doctor_id)}
              >
                <option value="">Pilih dokter</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField
              id="appointment_date"
              label="Tanggal Janji Temu"
              required
              hint="Tidak boleh sebelum hari ini"
              error={errors.appointment_date}
            >
              <DateInput
                id="appointment_date"
                min={mode === 'create' ? todayIso() : undefined}
                value={values.appointment_date}
                disabled={locked}
                onChange={(value) => update('appointment_date', value)}
                {...describedBy('appointment_date', errors.appointment_date, 'hint')}
              />
            </FormField>

            <FormField id="appointment_time" label="Waktu Janji Temu" required error={errors.appointment_time}>
              <input
                id="appointment_time"
                type="time"
                className="input"
                value={values.appointment_time}
                disabled={locked}
                onChange={(e) => update('appointment_time', e.target.value)}
                {...describedBy('appointment_time', errors.appointment_time)}
              />
            </FormField>

            <FormField id="complaint" label="Keluhan Pasien" required error={errors.complaint} className="form-grid__full">
              <textarea
                id="complaint"
                className="input"
                maxLength={500}
                placeholder="Keluhan utama pasien"
                value={values.complaint}
                disabled={locked}
                onChange={(e) => update('complaint', e.target.value)}
                {...describedBy('complaint', errors.complaint)}
              />
            </FormField>
          </div>
        </div>

        <div className="form-actions">
          <Button variant="secondary" onClick={onCancel} disabled={submitting} className="btn--cancel">
            Batal
          </Button>
          <Button type="submit" icon={Check} loading={submitting} disabled={locked}>
            {mode === 'create' ? 'Simpan Janji Temu' : 'Simpan Perubahan'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
