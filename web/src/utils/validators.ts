import type { AppointmentInput } from '../types/appointment';
import type { DoctorInput } from '../types/doctor';
import type { PatientInput } from '../types/patient';
import { isValidIsoDate, todayIso } from './format';

/** Aturan validasi di sisi Web — selaras dengan validasi API agar pesan muncul sebelum request dikirim. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const PHONE_RE = /^(\+62|0)\d{8,13}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validatePatient(p: PatientInput): FieldErrors<PatientInput> {
  const e: FieldErrors<PatientInput> = {};
  const name = p.name.trim();
  if (!name) e.name = 'Nama pasien wajib diisi';
  else if (name.length < 3 || name.length > 100) e.name = 'Nama pasien harus 3–100 karakter';
  if (!p.gender) e.gender = 'Jenis kelamin wajib dipilih';
  if (!p.birth_date) e.birth_date = 'Tanggal lahir wajib diisi';
  else if (!isValidIsoDate(p.birth_date)) e.birth_date = 'Tanggal lahir tidak valid (format: dd/mm/yyyy)';
  else if (p.birth_date > todayIso()) e.birth_date = 'Tanggal lahir tidak boleh melebihi hari ini';
  // REST API saat ini mewajibkan nomor HP pasien.
  if (!p.phone.trim()) e.phone = 'Nomor HP wajib diisi';
  else if (!PHONE_RE.test(p.phone.trim())) e.phone = 'Nomor HP tidak valid (contoh: 081234567890)';
  if (p.address.trim().length > 255) e.address = 'Alamat maksimal 255 karakter';
  return e;
}

export function validateDoctor(d: DoctorInput): FieldErrors<DoctorInput> {
  const e: FieldErrors<DoctorInput> = {};
  const name = d.name.trim();
  if (!name) e.name = 'Nama dokter wajib diisi';
  else if (name.length < 3 || name.length > 100) e.name = 'Nama dokter harus 3–100 karakter';
  if (!d.email.trim()) e.email = 'Email wajib diisi';
  else if (!EMAIL_RE.test(d.email.trim())) e.email = 'Email tidak valid (contoh: nama@email.com)';
  if (d.phone.trim() && !PHONE_RE.test(d.phone.trim())) e.phone = 'Nomor HP tidak valid (contoh: 081234567890)';
  if (!d.str_number.trim()) e.str_number = 'No. STR wajib diisi';
  return e;
}

export function validateAppointment(a: AppointmentInput, opts: { allowPastDate?: boolean } = {}): FieldErrors<AppointmentInput> {
  const e: FieldErrors<AppointmentInput> = {};
  if (!a.patient_id) e.patient_id = 'Pasien wajib dipilih';
  if (!a.doctor_id) e.doctor_id = 'Dokter wajib dipilih';
  if (!a.appointment_date) e.appointment_date = 'Tanggal janji temu wajib diisi';
  else if (!opts.allowPastDate && a.appointment_date < todayIso()) e.appointment_date = 'Tanggal janji temu tidak boleh sebelum hari ini';
  if (!a.appointment_time) e.appointment_time = 'Waktu janji temu wajib diisi';
  // Kolom complaint wajib (NOT NULL) di database; keluhan kosong ditolak server dengan 500.
  if (!a.complaint.trim()) e.complaint = 'Keluhan pasien wajib diisi';
  else if (a.complaint.trim().length > 500) e.complaint = 'Keluhan maksimal 500 karakter';
  return e;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}
