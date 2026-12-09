export type Gender = 'L' | 'P';

/**
 * Data pasien dari API. Field opsional belum dikirim REST API saat ini,
 * dan kontrak finalnya masih menunggu kesepakatan (usulan D-11, Q-02).
 */
export interface Patient {
  id: number;
  medical_record_no?: string | null;
  nik?: string | null;
  name: string;
  gender: Gender | null;
  /** Format YYYY-MM-DD */
  birth_date: string | null;
  phone: string | null;
  address: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Data yang dikirim saat menambah / mengubah pasien; hanya field yang disimpan REST API saat ini. */
export interface PatientInput {
  name: string;
  gender: Gender | '';
  birth_date: string;
  phone: string;
  address: string;
}
