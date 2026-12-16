// Tipe data mengikuti tabel di API (patients, doctors, appointments)

export type Gender = 'L' | 'P';

export interface Patient {
  id: number;
  name: string;
  phone: string;
  birth_date: string; // YYYY-MM-DD
  gender: Gender;
  address: string;
}

export interface Doctor {
  id: number;
  name: string;
  days: number[]; // 0 = Minggu ... 6 = Sabtu
  hours: string;
  // tanggal cuti dokter (YYYY-MM-DD)
  leave_dates: string[];
}

export type AppointmentStatus = 'waiting' | 'called' | 'done' | 'cancelled';

export interface Appointment {
  id: number;
  doctor_id: number;
  appointment_date: string; // YYYY-MM-DD
  appointment_time: string; // HH:MM (sama dengan Web)
  complaint: string;
  queue_number: number;
  status: AppointmentStatus;
}
