export type Gender = 'L' | 'P';

// Data pasien dari API (field opsional belum dikirim API)
export interface Patient {
  id: number;
  medical_record_no?: string | null;
  nik?: string | null;
  name: string;
  gender: Gender | null;
  // format YYYY-MM-DD
  birth_date: string | null;
  phone: string | null;
  address: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

// Data yang dikirim saat tambah / ubah pasien
export interface PatientInput {
  name: string;
  gender: Gender | '';
  birth_date: string;
  phone: string;
  address: string;
}
