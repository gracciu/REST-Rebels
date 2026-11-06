import type { Crumb } from './Topbar';

/** Menentukan breadcrumb dari alamat halaman. */
export function crumbsFor(pathname: string): Crumb[] {
  const parts = pathname.split('/').filter(Boolean);
  const [section, second, third] = parts;
  switch (section) {
    case undefined:
      return [{ label: 'Dashboard' }];
    case 'pasien': {
      const base: Crumb = { label: 'Data Pasien', to: '/pasien' };
      if (second === 'baru') return [base, { label: 'Tambah Pasien' }];
      if (second && third === 'ubah') return [base, { label: 'Ubah Data Pasien' }];
      if (second) return [base, { label: 'Detail Pasien' }];
      return [base];
    }
    case 'dokter':
      return [{ label: 'Data Dokter' }];
    case 'janji-temu': {
      const base: Crumb = { label: 'Janji Temu', to: '/janji-temu' };
      if (second === 'baru') return [base, { label: 'Buat Janji Temu' }];
      if (second && third === 'ubah') return [base, { label: 'Ubah Janji Temu' }];
      return [base];
    }
    case 'antrean':
      return [{ label: 'Antrean' }];
    default:
      return [{ label: 'Halaman Tidak Ditemukan' }];
  }
}
