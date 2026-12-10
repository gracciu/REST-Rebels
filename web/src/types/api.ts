// Format respons API (sama dengan template dosen)
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiFailure {
  success: false;
  message: string;
  error: string | null;
  // error per field (validasi 400)
  errors?: Record<string, string>;
}

// Format error yang dipakai di Web
export interface ApiError {
  // kode status HTTP, 0 = server tidak bisa dihubungi
  status: number;
  // pesan yang ditampilkan ke user
  message: string;
  // judul error dari server
  title?: string;
  // error per field untuk ditampilkan di bawah input
  fieldErrors: Record<string, string>;
}
