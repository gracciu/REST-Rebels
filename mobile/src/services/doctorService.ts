import axiosClient from '../api/axiosClient';
import { toDoctor } from '../data/doctors';
import { Doctor } from '../types';

// Data dokter dari API (tabel doctors)
export interface ApiDoctor {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  str_number: string;
}

export const doctorService = {
  // GET /doctors
  async getAll(): Promise<Doctor[]> {
    const res = await axiosClient.get('/doctors');
    const rows: ApiDoctor[] = res.data.data ?? [];
    return rows.map(toDoctor).sort((a, b) => a.id - b.id);
  },
};
