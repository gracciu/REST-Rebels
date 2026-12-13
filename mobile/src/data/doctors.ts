import { Doctor } from '../types';

// Data statis dulu. Nanti diganti hasil apiClient.get('/doctors')
export const DOCTORS: Doctor[] = [
  { id: 1, name: 'Dr. Rina A', specialty: 'Dokter Umum', days: [1, 3, 5], dayLabel: 'Senin, Rabu, Jumat', hours: '08.00–14.00 WIB', blockedDates: [6] },
  { id: 2, name: 'Dr. Andi S', specialty: 'Dokter Umum', days: [2, 4, 5], dayLabel: 'Selasa, Kamis, Jumat', hours: '08.00–14.00 WIB', blockedDates: [] },
  { id: 3, name: 'Dr. Dewi P', specialty: 'Dokter Umum', days: [1, 3, 6], dayLabel: 'Senin, Rabu, Sabtu', hours: '08.00–14.00 WIB', blockedDates: [] },
  { id: 4, name: 'Dr. Budi K', specialty: 'Dokter Umum', days: [2, 3, 6], dayLabel: 'Selasa, Rabu, Sabtu', hours: '08.00–14.00 WIB', blockedDates: [] },
  { id: 5, name: 'Dr. Lidia M', specialty: 'Dokter Umum', days: [3, 5, 6], dayLabel: 'Rabu, Jumat, Sabtu', hours: '08.00–14.00 WIB', blockedDates: [] },
];

export const TIME_SLOTS = ['08.00', '09.00', '10.00', '11.00', '13.00'];
export const DISABLED_SLOTS = ['10.00'];

export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const DAY_HEADERS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// Kalender November 2026
export const YEAR = 2026;
export const MONTH = 10; // 0-based
export const DAYS_IN_MONTH = 30;
