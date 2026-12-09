/** Mengikuti kolom tabel `doctors` dan respons GET /Doctor. */
export interface Doctor {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  str_number: string;
}

export interface DoctorInput {
  name: string;
  email: string;
  phone: string;
  str_number: string;
}
