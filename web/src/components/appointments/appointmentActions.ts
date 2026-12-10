import type { Appointment } from '../../types/appointment';

// Aksi janji temu: Ubah hanya saat Menunggu, Batalkan saat Menunggu/Dipanggil
export const canEdit = (a: Appointment) => a.status === 'waiting';
export const canCancel = (a: Appointment) => a.status === 'waiting' || a.status === 'called';
export const hasActions = (a: Appointment) => canEdit(a) || canCancel(a);
