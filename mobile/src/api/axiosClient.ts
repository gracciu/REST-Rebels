import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Alamat API.
// 1. Kalau ada EXPO_PUBLIC_API_URL di file .env, pakai itu.
// 2. Kalau tidak, pakai IP laptop yang menjalankan Expo (port 3000).
//    HP tidak bisa buka "localhost", jadi harus pakai IP laptop.
function getBaseURL(): string {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `http://${window.location.hostname}:3000/api`;
  }
  // contoh hostUri: "192.168.1.5:8081"
  const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
  return `http://${host}:3000/api`;
}

export const API_URL = getBaseURL();

const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Ambil pesan error yang bisa ditampilkan ke user
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return 'Server tidak dapat dihubungi. Pastikan HP dan laptop memakai Wi-Fi yang sama.';
    if (err.response.status >= 500) return 'Terjadi gangguan pada server. Coba lagi beberapa saat.';
    const body = err.response.data as { message?: string; error?: string } | undefined;
    return body?.error || body?.message || 'Permintaan gagal.';
  }
  return 'Terjadi kesalahan. Coba lagi.';
}

export default axiosClient;
