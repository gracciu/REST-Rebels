/** Format respons standar API (mengikuti template server dosen). */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiFailure {
  success: false;
  message: string;
  error: string | null;
  /** Detail galat per field (dikirim API saat validasi gagal / 400). */
  errors?: Record<string, string>;
}

/** Galat yang sudah dinormalisasi oleh lapisan service. */
export interface ApiError {
  /** Kode status HTTP; 0 jika server tidak dapat dihubungi. */
  status: number;
  /** Pesan utama yang siap ditampilkan ke pengguna (detail galat dari server bila ada). */
  message: string;
  /** Ringkasan galat dari server (field `message`), mis. "NIK sudah terdaftar". */
  title?: string;
  /** Galat per field untuk ditampilkan di bawah input form. */
  fieldErrors: Record<string, string>;
}
