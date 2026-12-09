import type { Appointment } from '../../types/appointment';

/** Aksi janji temu (HF-09). Ubah: hanya Menunggu. Batalkan: Menunggu/Dipanggil. Status lain tanpa aksi. */
export const canEdit = (a: Appointment) => a.status === 'waiting';
export const canCancel = (a: Appointment) => a.status === 'waiting' || a.status === 'called';
export const hasActions = (a: Appointment) => canEdit(a) || canCancel(a);
