import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { Doctor, DoctorInput } from '../../types/doctor';
import { hasErrors, validateDoctor, type FieldErrors } from '../../utils/validators';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { describedBy } from '../../utils/aria';
import { Alert } from '../ui/Alert';
import type { SubmitResult } from '../../types/form';

interface DoctorFormModalProps {
  /** null = tambah dokter, berisi data = ubah dokter */
  doctor: Doctor | null;
  onClose: () => void;
  onSubmit: (values: DoctorInput) => Promise<SubmitResult | undefined>;
}

function toInput(doctor: Doctor | null): DoctorInput {
  return doctor
    ? { name: doctor.name, email: doctor.email, phone: doctor.phone ?? '', str_number: doctor.str_number }
    : { name: '', email: '', phone: '', str_number: '' };
}

/** Modal tambah/ubah dokter (HF-07/HF-08). Dirender ulang (key) setiap kali dibuka. */
export function DoctorFormModal({ doctor, onClose, onSubmit }: DoctorFormModalProps) {
  const [values, setValues] = useState<DoctorInput>(() => toInput(doctor));
  const [errors, setErrors] = useState<FieldErrors<DoctorInput>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof DoctorInput>(key: K, value: DoctorInput[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const clientErrors = validateDoctor(values);
    if (hasErrors(clientErrors)) {
      setErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    const result = await onSubmit(values);
    setSubmitting(false);
    if (result) {
      setErrors((result.fieldErrors ?? {}) as FieldErrors<DoctorInput>);
      if (result.message) setFormError(result.message);
    }
  }

  return (
    <Modal
      open
      title={doctor ? 'Ubah Data Dokter' : 'Tambah Dokter'}
      onClose={onClose}
      busy={submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting} className="btn--cancel">
            Batal
          </Button>
          <Button type="submit" form="doctor-form" icon={Check} loading={submitting}>
            Simpan Dokter
          </Button>
        </>
      }
    >
      <form id="doctor-form" className="modal__body doctor-form" onSubmit={handleSubmit} noValidate>
        {formError && <Alert message={formError} />}
        <FormField id="doctor-name" label="Nama Dokter" required error={errors.name}>
          <input
            id="doctor-name"
            className="input"
            maxLength={100}
            placeholder="Contoh: dr. Nama Dokter"
            value={values.name}
            onChange={(e) => update('name', e.target.value)}
            // Fokus awal diatur Modal (data-autofocus) agar fokus bisa kembali ke tombol pemicu saat ditutup.
            data-autofocus
            {...describedBy('doctor-name', errors.name)}
          />
        </FormField>
        <FormField id="doctor-email" label="Email" required error={errors.email}>
          <input
            id="doctor-email"
            type="email"
            className="input"
            maxLength={100}
            placeholder="Contoh: nama@email.com"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            {...describedBy('doctor-email', errors.email)}
          />
        </FormField>
        {/* Tidak wajib: cukup ditandai tanpa tanda *, tanpa tulisan "Opsional". */}
        <FormField id="doctor-phone" label="No. HP" error={errors.phone}>
          <input
            id="doctor-phone"
            className="input"
            inputMode="tel"
            maxLength={16}
            placeholder="Contoh: 081234567890"
            value={values.phone}
            onChange={(e) => update('phone', e.target.value.replace(/[^\d+]/g, ''))}
            {...describedBy('doctor-phone', errors.phone)}
          />
        </FormField>
        <FormField id="doctor-str" label="No. STR" required error={errors.str_number}>
          <input
            id="doctor-str"
            className="input"
            maxLength={50}
            placeholder="Contoh: STR-123456-2026"
            value={values.str_number}
            onChange={(e) => update('str_number', e.target.value)}
            {...describedBy('doctor-str', errors.str_number)}
          />
        </FormField>
      </form>
    </Modal>
  );
}
