import { Doctor } from '../types';

// Nama dokter diambil dari API, tapi jadwal belum ada di database.
// Jadi sementara jadwal diambil dari contoh di bawah (diputar sesuai id dokter).
const SCHEDULES: Pick<Doctor, 'days' | 'hours' | 'leave_dates'>[] = [
  { days: [1, 3, 5], hours: '08.00–14.00 WIB', leave_dates: ['2026-12-16', '2026-12-18'] },
  { days: [2, 4, 5], hours: '08.00–14.00 WIB', leave_dates: [] },
  { days: [1, 3, 6], hours: '08.00–14.00 WIB', leave_dates: ['2026-12-21'] },
  { days: [2, 3, 6], hours: '08.00–14.00 WIB', leave_dates: [] },
  { days: [3, 5, 6], hours: '08.00–14.00 WIB', leave_dates: ['2026-12-12'] },
];

// Ubah data dokter dari API jadi data dokter di Mobile
export function toDoctor(api: { id: number; name: string }): Doctor {
  const schedule = SCHEDULES[(api.id - 1) % SCHEDULES.length];
  return { id: api.id, name: api.name, ...schedule };
}

// Tanggal libur klinik
export const CLINIC_HOLIDAYS: Record<string, string> = {
  '2026-12-24': 'Cuti bersama Natal',
  '2026-12-25': 'Hari Raya Natal',
  '2027-01-01': 'Tahun Baru 2027',
};

// Format jam HH:MM (sama dengan Web)
export const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00'];
// Jam yang sudah penuh
export const FULL_SLOTS = ['10:00'];

// Booking dibuka 14 hari ke depan
export const BOOKING_RANGE_DAYS = 13;

// Cek tanggal bisa dipilih atau tidak (null = bisa)
export function unavailableReason(doctor: Doctor, iso: string, dayOfWeek: number): string | null {
  if (CLINIC_HOLIDAYS[iso]) return `Klinik libur: ${CLINIC_HOLIDAYS[iso]}.`;
  if (doctor.leave_dates.includes(iso)) return `${doctor.name} sedang cuti pada tanggal ini.`;
  if (!doctor.days.includes(dayOfWeek)) return `${doctor.name} tidak praktik pada hari tersebut.`;
  return null;
}

// Daftar tanggal dokter yang bisa dipilih
export function availableDates(doctor: Doctor, from = new Date()): Date[] {
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  const list: Date[] = [];
  for (let i = isTodayClosed(from) ? 1 : 0; i <= BOOKING_RANGE_DAYS; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (unavailableReason(doctor, iso, d.getDay()) === null) list.push(d);
  }
  return list;
}

const DAY_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// Jadwal terdekat dokter
export function nextSchedule(doctor: Doctor): { label: string; date: Date | null } {
  const first = availableDates(doctor)[0];
  if (!first) return { label: 'Belum ada jadwal dalam 14 hari ke depan', date: null };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((first.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return { label: 'Tersedia hari ini', date: first };
  if (diff === 1) return { label: 'Tersedia besok', date: first };
  return { label: `Jadwal terdekat: ${DAY_SHORT_ID[first.getDay()]}, ${first.getDate()} ${MONTH_SHORT_ID[first.getMonth()]}`, date: first };
}

// Cek apakah jam praktik hari ini sudah lewat
export function isTodayClosed(now = new Date()): boolean {
  const [h, m] = TIME_SLOTS[TIME_SLOTS.length - 1].split(':').map(Number);
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
}
