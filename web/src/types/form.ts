/** Hasil pengiriman form: undefined jika berhasil, berisi galat jika gagal. */
export interface SubmitResult {
  message?: string;
  fieldErrors?: Record<string, string>;
}
