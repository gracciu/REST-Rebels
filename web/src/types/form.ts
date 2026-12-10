// undefined = berhasil, ada isi = error
export interface SubmitResult {
  message?: string;
  fieldErrors?: Record<string, string>;
}
