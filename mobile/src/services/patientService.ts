import axiosClient from '../api/axiosClient';
import { Patient } from '../types';

// Data yang dikirim ke API (tanpa id)
export type PatientInput = Omit<Patient, 'id'>;

// Data pasien dari Web bisa ada yang kosong (null), jadi diisi string kosong
function fromApi(raw: Record<string, unknown>): Patient {
  return {
    id: Number(raw.id),
    name: String(raw.name ?? ''),
    phone: String(raw.phone ?? ''),
    birth_date: String(raw.birth_date ?? ''),
    gender: raw.gender === 'P' ? 'P' : 'L',
    address: String(raw.address ?? ''),
  };
}

export const patientService = {
  // GET /patients
  async getAll(): Promise<Patient[]> {
    const res = await axiosClient.get('/patients');
    return (res.data.data ?? []).map(fromApi);
  },
  // cari pasien berdasarkan No. HP
  // API belum punya pencarian No. HP, jadi dicari di HP
  async findByPhone(phone: string): Promise<Patient | undefined> {
    const list = await patientService.getAll();
    return list.find((p) => (p.phone ?? '').replace(/[\s-]/g, '') === phone);
  },
  // POST /patients
  async create(data: PatientInput): Promise<Patient> {
    const res = await axiosClient.post('/patients', data);
    return fromApi(res.data.data);
  },
  // PUT /patients/:id
  async update(id: number, data: PatientInput): Promise<Patient | null> {
    const res = await axiosClient.put(`/patients/${id}`, data);
    return res.data.data ? fromApi(res.data.data) : null;
  },
};
