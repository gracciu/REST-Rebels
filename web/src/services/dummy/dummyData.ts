/* =========================================================
 * ⚠️ DATA DUMMY — HANYA UNTUK PREVIEW UI
 * Data di file ini fiktif dan TIDAK berasal dari database.
 * Hanya dipakai bila VITE_USE_DUMMY_DATA=true (lihat .env.example),
 * yaitu selama REST API kelompok belum tersedia.
 * ========================================================= */
import type { Doctor } from '../../types/doctor';
import type { Patient } from '../../types/patient';
import type { AppointmentStatus } from '../../types/appointment';
import { todayIso } from '../../utils/format';

/** Baris janji temu seperti tersimpan di tabel (tanpa field gabungan). */
export interface AppointmentRecord {
  id: number;
  patient_id: number;
  doctor_id: number;
  appointment_date: string;
  complaint: string | null;
  queue_number: number;
  status: AppointmentStatus;
  created_at: string;
  updated_at: string;
}

const now = new Date().toISOString();
const today = todayIso();

/** `specialization` hanya untuk tampilan janji temu di mode dummy; tidak ada di API. */
export type DummyDoctor = Doctor & { specialization: string };

export const DUMMY_DOCTORS: DummyDoctor[] = [
  { id: 1, name: 'dr. Andi Pratama', email: 'andi@contoh.test', specialization: 'Dokter Umum', phone: '081260000001', str_number: 'STR-DUMMY-001' },
  { id: 2, name: 'dr. Sari Lestari', email: 'sari@contoh.test', specialization: 'Dokter Umum', phone: '081260000002', str_number: 'STR-DUMMY-002' },
  { id: 3, name: 'drg. Budi Santoso', email: 'budi@contoh.test', specialization: 'Dokter Gigi', phone: '081260000003', str_number: 'STR-DUMMY-003' },
  { id: 4, name: 'dr. Maya Putri, Sp.A', email: 'maya@contoh.test', specialization: 'Spesialis Anak', phone: '081260000004', str_number: 'STR-DUMMY-004' },
  { id: 5, name: 'dr. Rudi Hartono, Sp.PD', email: 'rudi@contoh.test', specialization: 'Spesialis Penyakit Dalam', phone: '081260000005', str_number: 'STR-DUMMY-005' },
];

export const DUMMY_PATIENTS: Patient[] = [
  { id: 1, medical_record_no: 'RM-000001', nik: '1271010101900001', name: 'Ahmad Fauzi', gender: 'L', birth_date: '1990-01-01', phone: '081370000001', address: 'Jl. Contoh No. 1, Medan', created_at: now, updated_at: now },
  { id: 2, medical_record_no: 'RM-000002', nik: '1271020202920002', name: 'Siti Rahmawati', gender: 'P', birth_date: '1992-02-02', phone: '081370000002', address: 'Jl. Contoh No. 2, Medan', created_at: now, updated_at: now },
  { id: 3, medical_record_no: 'RM-000003', nik: '1271030303850003', name: 'Joko Susilo', gender: 'L', birth_date: '1985-03-03', phone: '081370000003', address: 'Jl. Contoh No. 3, Medan', created_at: now, updated_at: now },
  { id: 4, medical_record_no: 'RM-000004', nik: '1271040404000004', name: 'Dewi Anggraini', gender: 'P', birth_date: '2000-04-04', phone: null, address: 'Jl. Contoh No. 4, Medan', created_at: now, updated_at: now },
  { id: 5, medical_record_no: 'RM-000005', nik: '1271050505150005', name: 'Rizky Ramadhan', gender: 'L', birth_date: '2015-05-05', phone: '081370000005', address: 'Jl. Contoh No. 5, Medan', created_at: now, updated_at: now },
  { id: 6, medical_record_no: 'RM-000006', nik: '1271060606780006', name: 'Nurhayati', gender: 'P', birth_date: '1978-06-06', phone: '081370000006', address: 'Jl. Contoh No. 6, Medan', created_at: now, updated_at: now },
];

export const DUMMY_APPOINTMENTS: AppointmentRecord[] = [
  { id: 1, patient_id: 1, doctor_id: 1, appointment_date: today, complaint: 'Demam dan batuk sejak 3 hari', queue_number: 1, status: 'done', created_at: now, updated_at: now },
  { id: 2, patient_id: 2, doctor_id: 1, appointment_date: today, complaint: 'Kontrol tekanan darah', queue_number: 2, status: 'called', created_at: now, updated_at: now },
  { id: 3, patient_id: 3, doctor_id: 1, appointment_date: today, complaint: 'Sakit kepala', queue_number: 3, status: 'waiting', created_at: now, updated_at: now },
  { id: 4, patient_id: 4, doctor_id: 3, appointment_date: today, complaint: 'Sakit gigi geraham', queue_number: 1, status: 'waiting', created_at: now, updated_at: now },
  { id: 5, patient_id: 5, doctor_id: 4, appointment_date: today, complaint: 'Imunisasi lanjutan', queue_number: 1, status: 'waiting', created_at: now, updated_at: now },
  { id: 6, patient_id: 6, doctor_id: 4, appointment_date: today, complaint: 'Konsultasi gizi anak', queue_number: 2, status: 'cancelled', created_at: now, updated_at: now },
];
