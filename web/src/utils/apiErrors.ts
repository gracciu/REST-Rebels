import type { ApiError } from '../types/api';
import type { SubmitResult } from '../types/form';
import { isApiError } from '../services/api';

/** Mengubah galat API menjadi hasil form: galat per field (400/409) + pesan umum. */
export function toSubmitResult(err: unknown): SubmitResult {
  const e: ApiError = isApiError(err)
    ? err
    : { status: 0, message: 'Terjadi kesalahan yang tidak terduga.', fieldErrors: {} };
  const hasFieldErrors = Object.keys(e.fieldErrors).length > 0;
  return {
    fieldErrors: e.fieldErrors,
    // Galat validasi cukup ditampilkan di bawah field; selain itu tampilkan di kotak pesan.
    message: hasFieldErrors && e.status === 400 ? undefined : e.message,
  };
}

export function errorMessage(err: unknown): string {
  return isApiError(err) ? err.message : 'Terjadi kesalahan yang tidak terduga.';
}
