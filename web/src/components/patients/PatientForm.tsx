import { useState, type FormEvent } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import type { PatientInput } from '../../types/patient';
import { hasErrors, validatePatient, type FieldErrors } from '../../utils/validators';
import { todayIso } from '../../utils/format';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { FormField } from '../ui/FormField';
import { describedBy } from '../../utils/aria';
import { Alert } from '../ui/Alert';
import type { SubmitResult } from '../../types/form';


interface PatientFormProps {
  mode: 'create' | 'edit';
  initialValues: PatientInput;
  medicalRecordNo?: string;
  /** Mengirim data ke API. Kembalikan galat bila gagal, atau undefined bila berhasil. */
  onSubmit: (values: PatientInput) => Promise<SubmitResult | undefined>;
  onCancel: () => void;
}

/** Form identitas pasien untuk tambah (HF-03) dan ubah (HF-04). */
export function PatientForm({ mode, initialValues, medicalRecordNo, onSubmit, onCancel }: PatientFormProps) {
  const [values, setValues] = useState<PatientInput>(initialValues);
  const [errors, setErrors] = useState<FieldErrors<PatientInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof PatientInput>(key: K, value: PatientInput[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    // Hapus pesan galat field saat pengguna memperbaikinya.
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const clientErrors = validatePatient(values);
    if (hasErrors(clientErrors)) {
      setErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    const result = await onSubmit(values);
    setSubmitting(false);
    if (result) {
      setErrors((result.fieldErrors ?? {}) as FieldErrors<PatientInput>);
      if (result.message) setFormError(result.message);
    }
  }

  return (
    <Card className="form-card">
      <form onSubmit={handleSubmit} noValidate>
        <h2 className="text-heading-card form-card__title">Identitas Pasien</h2>
        {formError && <Alert message={formError} />}

        <div className="form-grid">
          {mode === 'edit' && medicalRecordNo && (
            <FormField id="medical_record_no" label="No. Rekam Medis" hint="Dibuat otomatis oleh sistem">
              <input id="medical_record_no" className="input" value={medicalRecordNo} readOnly />
            </FormField>
          )}
          {mode === 'edit' && medicalRecordNo && <div className="form-grid__spacer" aria-hidden />}

          <FormField id="name" label="Nama Lengkap" required error={errors.name}>
            <input
              id="name"
              className="input"
              maxLength={100}
              placeholder="Nama sesuai KTP"
              value={values.name}
              onChange={(e) => update('name', e.target.value)}
              {...describedBy('name', errors.name)}
            />
          </FormField>

          <fieldset className={`field field--fieldset${errors.gender ? ' field--error' : ''}`}>
            <legend className="field__label">
              Jenis Kelamin<span className="field__required" aria-hidden> *</span>
            </legend>
            <div className="radio-group" role="radiogroup" aria-invalid={errors.gender ? true : undefined}>
              <label className="radio">
                <input
                  type="radio"
                  name="gender"
                  value="L"
                  checked={values.gender === 'L'}
                  onChange={() => update('gender', 'L')}
                />
                Laki-laki
              </label>
              <label className="radio">
                <input
                  type="radio"
                  name="gender"
                  value="P"
                  checked={values.gender === 'P'}
                  onChange={() => update('gender', 'P')}
                />
                Perempuan
              </label>
            </div>
            {errors.gender && (
              <p className="field__error" role="alert">
                <CircleAlert size={14} aria-hidden />
                {errors.gender}
              </p>
            )}
          </fieldset>

          <FormField id="birth_date" label="Tanggal Lahir" required error={errors.birth_date}>
            <input
              id="birth_date"
              type="date"
              className="input"
              max={todayIso()}
              value={values.birth_date}
              onChange={(e) => update('birth_date', e.target.value)}
              {...describedBy('birth_date', errors.birth_date)}
            />
          </FormField>

          <FormField id="phone" label="No. HP" required error={errors.phone}>
            <input
              id="phone"
              className="input"
              inputMode="tel"
              maxLength={16}
              placeholder="Contoh: 081234567890"
              value={values.phone}
              onChange={(e) => update('phone', e.target.value.replace(/[^\d+]/g, ''))}
              {...describedBy('phone', errors.phone)}
            />
          </FormField>
          <div className="form-grid__spacer" aria-hidden />

          <FormField id="address" label="Alamat" error={errors.address} className="form-grid__full">
            <textarea
              id="address"
              className="input"
              maxLength={255}
              placeholder="Alamat tempat tinggal"
              value={values.address}
              onChange={(e) => update('address', e.target.value)}
              {...describedBy('address', errors.address)}
            />
          </FormField>
        </div>

        <div className="form-actions">
          <Button variant="secondary" onClick={onCancel} disabled={submitting} className="btn--cancel">
            Batal
          </Button>
          <Button type="submit" icon={Check} loading={submitting}>
            {mode === 'create' ? 'Simpan Pasien' : 'Simpan Perubahan'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
