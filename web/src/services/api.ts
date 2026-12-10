import axios, { AxiosError } from 'axios';
import type { ApiError, ApiFailure, ApiSuccess } from '../types/api';
import { dummyAdapter } from './dummy/dummyAdapter';

// Alamat API dari file .env
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';

// Mode data dummy (VITE_USE_DUMMY_DATA=true), data tidak masuk database
export const USE_DUMMY_DATA: boolean = import.meta.env.VITE_USE_DUMMY_DATA === 'true';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
  ...(USE_DUMMY_DATA ? { adapter: dummyAdapter } : {}),
});

// Ubah error dari axios jadi satu format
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
    // error server cukup di console, user lihat pesan umum
    if (status >= 500) {
      console.error('[API]', status, body?.error ?? body?.message);
      return { status, message: 'Terjadi gangguan pada server. Coba lagi beberapa saat.', fieldErrors: {} };
    }
    // endpoint belum ada di API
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

// Jalankan request lalu ambil isi data
export async function request<T>(promise: Promise<{ data: ApiSuccess<T> }>): Promise<T> {
  try {
    const res = await promise;
    return res.data.data;
  } catch (err) {
    throw toApiError(err);
  }
}

// Sama seperti request, tapi ikut ambil pesan dari server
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
