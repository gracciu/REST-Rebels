export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const DAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const pad = (n: number) => String(n).padStart(2, '0');

// Date ke "YYYY-MM-DD"
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// "YYYY-MM-DD" ke Date
export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// Contoh: Kamis, 10 Des 2026
export function formatLongDate(iso: string): string {
  const d = fromISODate(iso);
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

// Contoh: 10 Desember 2026
export function formatBirthDate(iso: string): string {
  const d = fromISODate(iso);
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

// Ubah DD/MM/YYYY ke YYYY-MM-DD, null kalau tidak valid
export function parseBirthInput(text: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  if (d.getFullYear() !== Number(yyyy) || d.getMonth() !== Number(mm) - 1 || d.getDate() !== Number(dd)) {
    return null;
  }
  if (d > startOfToday() || Number(yyyy) < 1900) return null;
  return toISODate(d);
}

// Sapaan sesuai jam
export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

// Hari praktik, contoh: Senin, Rabu, Jumat
export function dayLabel(days: number[]): string {
  return [...days].sort((a, b) => a - b).map((d) => DAY_NAMES[d]).join(', ');
}

// Tampilkan jam pakai titik (09.00)
export function formatTime(hhmm: string): string {
  return hhmm.replace(':', '.');
}

// Format tanggal otomatis jadi DD/MM/YYYY
export function maskDate(text: string): string {
  const d = text.replace(/D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

// YYYY-MM-DD ke DD/MM/YYYY untuk form
export function isoToInput(iso: string): string {
  if (!iso) return '';
  const [y, m, dd] = iso.split('-');
  return `${dd}/${m}/${y}`;
}
