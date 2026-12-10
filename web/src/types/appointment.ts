export type AppointmentStatus = 'waiting' | 'called' | 'done' | 'cancelled';

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_id: number;
  // format YYYY-MM-DD
  appointment_date: string;
  // format HH:mm
  appointment_time?: string | null;
  complaint: string | null;
  queue_number: number;
  status: AppointmentStatus;
  created_at: string;
  updated_at: string;
  // data tambahan dari tabel pasien & dokter
  patient_name: string;
  medical_record_no: string;
  doctor_name: string;
  doctor_specialization: string;
}

export interface AppointmentInput {
  patient_id: number | null;
  doctor_id: number | null;
  appointment_date: string;
  appointment_time: string;
  complaint: string;
}

export interface AppointmentFilter {
  date?: string;
  status?: AppointmentStatus | '';
  doctor_id?: number | '';
  patient_id?: number;
}
