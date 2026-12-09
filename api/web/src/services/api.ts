import axios, { AxiosError } from 'axios';
import type { ApiError, ApiFailure, ApiSuccess } from '../types/api';
import { dummyAdapter } from './dummy/dummyAdapter';

/** Alamat REST API, dibaca dari file .env (VITE_API_BASE_URL). */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';

/**
 * Mode data dummy (hanya untuk preview UI selama REST API belum tersedia).
 * Aktif bila VITE_USE_DUMMY_DATA=true. Saat aktif, request tidak dikirim ke server
 * dan data TIDAK tersimpan di database. Halaman menampilkan banner peringatan.
 */
export const USE_DUMMY_DATA: boolean = import.meta.env.VITE_USE_DUMMY_DATA === 'true';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
  ...(USE_DUMMY_DATA ? { adapter: dummyAdapter } : {}),
});

/** Mengubah galat Axios menjadi satu bentuk (ApiError) yang mudah ditampilkan. */
export function toApiError(err: unknown): ApiError {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<ApiFailure>;
    if (axiosErr.code === 'ECONNABORTED') {
      return { status: 0, message: 'Server terlalu lama merespons. Coba lagi beberapa saat.', fieldErrors: {} };
    }
    if (!axiosErr.response) {
      return {
        status: 0,
        message: 'Server tidak dapat dihubungi. Periksa koneksi Anda, lalu coba lagi.',
        fieldErrors: {},
      };
    }
    const body = axiosErr.response.data;
    const status = axiosErr.response.status;
    // Detail teknis galat server (mis. teks SQLite) hanya dicatat di console, tidak ditampilkan ke pengguna.
    if (status >= 500) {
      console.error('[API]', status, body?.error ?? body?.message);
      return { status, message: 'Terjadi gangguan pada server. Coba lagi beberapa saat.', fieldErrors: {} };
    }
    // Pesan dari handler 404 server, yaitu endpoint yang belum tersedia di REST API.
    if (status === 404 && body?.message === 'Endpoint tidak ditemukan') {
      return { status, message: 'Fitur ini belum tersedia di server.', fieldErrors: {} };
    }
    const detail = body?.error && body.error !== body.message ? body.error : null;
    return {
      status,
      title: body?.message,
      message: detail ?? body?.message ?? `Permintaan gagal (status ${status}).`,
      fieldErrors: body?.errors ?? {},
    };
  }
  return { status: 0, message: 'Terjadi kesalahan yang tidak terduga.', fieldErrors: {} };
}

/** Menjalankan request lalu mengembalikan field `data` dari respons standar API. */
export async function request<T>(promise: Promise<{ data: ApiSuccess<T> }>): Promise<T> {
  try {
    const res = await promise;
    return res.data.data;
  } catch (err) {
    throw toApiError(err);
  }
}

/** Menjalankan request dan mengembalikan pesan sukses dari server beserta datanya. */
export async function requestWithMessage<T>(
  promise: Promise<{ data: ApiSuccess<T> }>,
): Promise<{ data: T; message: string }> {
  try {
    const res = await promise;
    return { data: res.data.data, message: res.data.message };
  } catch (err) {
    throw toApiError(err);
  }
}

export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'status' in value && 'fieldErrors' in value;
}
