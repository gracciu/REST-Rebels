export interface User {
  nama: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  tanggalLahir: string;
  alamat: string;
  noTelp: string;
  password: string;
}

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  days: number[]; // 0 = Minggu ... 6 = Sabtu
  dayLabel: string;
  hours: string;
  blockedDates: number[]; // tanggal (November 2026) yang penuh
}

export interface Appointment {
  doctor: Doctor;
  dateLabel: string;
  time: string;
  queue: string;
  complaint: string;
  status: 'Dikonfirmasi';
}
