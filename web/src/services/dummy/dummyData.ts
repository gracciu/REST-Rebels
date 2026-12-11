// DATA DUMMY, hanya untuk preview tampilan.
// Data fiktif, tidak diambil dari database.
import type { Doctor } from '../../types/doctor';
import type { Patient } from '../../types/patient';
import type { AppointmentStatus } from '../../types/appointment';
import { todayIso } from '../../utils/format';

// Data janji temu seperti di tabel database
export interface AppointmentRecord {
  id: number;
  patient_id: number;
  doctor_id: number;
  appointment_date: string;
  appointment_time?: string | null;
  complaint: string | null;
  queue_number: number;
  status: AppointmentStatus;
  created_at: string;
  updated_at: string;
}

const now = new Date().toISOString();
const today = todayIso();

export type DummyDoctor = Doctor;

export const DUMMY_DOCTORS: DummyDoctor[] = [
  { id: 1, name: 'dr. Andi Pratama', email: 'andi.pratama@medicare.test', phone: '081265338104', str_number: '3121100118094312' },
  { id: 2, name: 'dr. Sari Lestari', email: 'sari.lestari@medicare.test', phone: '085361027745', str_number: '3121100219056728' },
  { id: 3, name: 'drg. Budi Santoso', email: 'budi.santoso@medicare.test', phone: '081370946215', str_number: '3221100116071935' },
  { id: 4, name: 'dr. Maya Putri', email: 'maya.putri@medicare.test', phone: '082274510398', str_number: '3121100221038416' },
  { id: 5, name: 'dr. Rudi Hartono', email: 'rudi.hartono@medicare.test', phone: '081296153870', str_number: '3121100115027759' },
];

export const DUMMY_PATIENTS: Patient[] = [
  { id: 1, medical_record_no: 'RM-000001', nik: '1271041403900012', name: 'Ahmad Fauzi', gender: 'L', birth_date: '1990-03-14', phone: '081263451287', address: 'Jl. Setia Budi No. 21, Medan Selayang', created_at: now, updated_at: now },
  { id: 2, medical_record_no: 'RM-000002', nik: '1271124211870007', name: 'Siti Rahmawati', gender: 'P', birth_date: '1987-11-02', phone: '085296113420', address: 'Jl. Gatot Subroto Gg. Mawar No. 7, Medan Petisah', created_at: now, updated_at: now },
  { id: 3, medical_record_no: 'RM-000003', nik: '1271072308790031', name: 'Joko Susilo', gender: 'L', birth_date: '1979-08-23', phone: '081375509814', address: 'Jl. Brigjend Katamso No. 112, Medan Maimun', created_at: now, updated_at: now },
  { id: 4, medical_record_no: 'RM-000004', nik: '1271156507010004', name: 'Dewi Anggraini', gender: 'P', birth_date: '2001-07-25', phone: '089630172256', address: 'Jl. Sei Batang Hari No. 9B, Medan Sunggal', created_at: now, updated_at: now },
  { id: 5, medical_record_no: 'RM-000005', nik: '1271093006160018', name: 'Rizky Ramadhan', gender: 'L', birth_date: '2016-06-30', phone: '082167730452', address: 'Komp. Johor Indah Blok C No. 4, Medan Johor', created_at: now, updated_at: now },
  { id: 6, medical_record_no: 'RM-000006', nik: '1271024912680002', name: 'Nurhayati', gender: 'P', birth_date: '1968-12-09', phone: '081397120566', address: 'Jl. Pancing Pasar V No. 33, Medan Tembung', created_at: now, updated_at: now },
];

export const DUMMY_APPOINTMENTS: AppointmentRecord[] = [
  { id: 1, patient_id: 1, doctor_id: 1, appointment_date: today, appointment_time: '08:15', complaint: 'Demam dan batuk sejak 3 hari', queue_number: 1, status: 'done', created_at: now, updated_at: now },
  { id: 2, patient_id: 2, doctor_id: 1, appointment_date: today, appointment_time: '08:40', complaint: 'Kontrol tekanan darah', queue_number: 2, status: 'called', created_at: now, updated_at: now },
  { id: 3, patient_id: 3, doctor_id: 1, appointment_date: today, appointment_time: '09:20', complaint: 'Sakit kepala', queue_number: 3, status: 'waiting', created_at: now, updated_at: now },
  { id: 4, patient_id: 4, doctor_id: 3, appointment_date: today, appointment_time: '09:00', complaint: 'Sakit gigi geraham', queue_number: 1, status: 'waiting', created_at: now, updated_at: now },
  { id: 5, patient_id: 5, doctor_id: 4, appointment_date: today, appointment_time: '10:10', complaint: 'Imunisasi lanjutan', queue_number: 1, status: 'waiting', created_at: now, updated_at: now },
  { id: 6, patient_id: 6, doctor_id: 4, appointment_date: today, appointment_time: '10:45', complaint: 'Kontrol gula darah', queue_number: 2, status: 'cancelled', created_at: now, updated_at: now },
];
