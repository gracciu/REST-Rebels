import type { ApiError } from '../types/api';
import type { SubmitResult } from '../types/form';
import { isApiError } from '../services/api';

// Ubah error API jadi error form
export function toSubmitResult(err: unknown): SubmitResult {
  const e: ApiError = isApiError(err)
    ? err
    : { status: 0, message: 'Terjadi kesalahan yang tidak terduga.', fieldErrors: {} };
  const hasFieldErrors = Object.keys(e.fieldErrors).length > 0;
  return {
    fieldErrors: e.fieldErrors,
    // error validasi tampil di bawah input, selain itu di kotak pesan
    message: hasFieldErrors && e.status === 400 ? undefined : e.message,
  };
}

export function errorMessage(err: unknown): string {
  return isApiError(err) ? err.message : 'Terjadi kesalahan yang tidak terduga.';
}
