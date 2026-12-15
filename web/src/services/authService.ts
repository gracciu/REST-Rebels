import type { ApiError } from '../types/api';
import type { AdminSession } from '../types/auth';

// Sementara: API belum punya endpoint login, jadi akun dicek di Web dulu
// (hanya untuk demo). Nanti diganti POST /auth/login dari API.
const ADMIN = {
  username: 'admin',
  password: 'medicare2026',
  name: 'Admin Klinik',
  role: 'Administrator',
};

export const authService = {
  async login(username: string, password: string): Promise<AdminSession> {
    // jeda sebentar, anggap saja sedang menunggu server
    await new Promise((resolve) => setTimeout(resolve, 600));

    if (username.trim() !== ADMIN.username || password !== ADMIN.password) {
      const error: ApiError = { status: 401, message: 'Nama pengguna atau kata sandi salah.', fieldErrors: {} };
      throw error;
    }

    return { username: ADMIN.username, name: ADMIN.name, role: ADMIN.role };
  },
};
