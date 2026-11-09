import type { AppointmentStatus } from '../types/appointment';
import type { Gender, Patient } from '../types/patient';

/** YYYY-MM-DD → DD/MM/YYYY */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '-';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

/** True bila teks berformat YYYY-MM-DD dan tanggalnya benar-benar ada di kalender. */
export function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [y, m, d] = match.slice(1).map(Number);
  const date = new Date(0);
  date.setUTCFullYear(y, m - 1, d);
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Hanya angka, dengan garis miring otomatis: 14032000 → 14/03/2000 */
export function maskDateInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

/** DD/MM/YYYY → YYYY-MM-DD; null bila belum lengkap atau tanggalnya tidak ada. */
export function displayToIso(value: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  return isValidIsoDate(iso) ? iso : null;
}

/** Tanggal hari ini (zona waktu perangkat) dalam format YYYY-MM-DD */
export function todayIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Contoh: "Selasa, 3 November 2026" */
export function formatLongDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

/** Menyamarkan NIK di tabel: 1271••••••••0001 (KNF-09) */
export function maskNik(nik: string | null | undefined): string {
  if (!nik) return '-';
  if (nik.length < 8) return nik;
  return `${nik.slice(0, 4)}${'•'.repeat(nik.length - 8)}${nik.slice(-4)}`;
}

export function genderLabel(g: Gender | null | undefined): string {
  if (g === 'L') return 'Laki-laki';
  if (g === 'P') return 'Perempuan';
  return '-';
}

/** Nama pasien untuk pesan, ditambah No. RM bila tersedia. */
export function patientLabel(p: Pick<Patient, 'name' | 'medical_record_no'>): string {
  return p.medical_record_no ? `${p.name} (${p.medical_record_no})` : p.name;
}

/** Umur dalam tahun dari tanggal lahir YYYY-MM-DD */
export function ageFrom(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1;
  return age;
}

export function initials(name: string): string {
  const words = name.replace(/^(dr|drg)\.?\s+/i, '').split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  waiting: 'Menunggu',
  called: 'Dipanggil',
  done: 'Selesai',
  cancelled: 'Dibatalkan',
};

/**
 * Label status untuk ditampilkan. Bila API mengirim status di luar daftar Web
 * (mis. "Menunggu Konfirmasi"), teks asli dari API ditampilkan apa adanya.
 */
export function statusLabel(status: string): string {
  return (STATUS_LABEL as Record<string, string>)[status] ?? status;
}

export const STATUS_OPTIONS: { value: AppointmentStatus; label: string }[] = [
  { value: 'waiting', label: 'Menunggu' },
  { value: 'called', label: 'Dipanggil' },
  { value: 'done', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];
