import { api, request, requestWithMessage } from './api';
import type { ApiSuccess } from '../types/api';
import type { Patient, PatientInput } from '../types/patient';

/** Mengubah isian form menjadi body JSON yang diterima API. */
function toBody(input: PatientInput) {
  return {
    name: input.name.trim(),
    gender: input.gender,
    birth_date: input.birth_date,
    phone: input.phone.trim() || null,
    address: input.address.trim() || null,
  };
}

export const patientService = {
  /** GET /patients. API belum mendukung parameter pencarian, jadi penyaringan dilakukan di halaman. */
  getAll() {
    return request(api.get<ApiSuccess<Patient[]>>('/patients'));
  },
  /** GET /patients/:id */
  getById(id: number) {
    return request(api.get<ApiSuccess<Patient>>(`/patients/${id}`));
  },
  /** POST /patients. API mengembalikan data pasien yang tersimpan. */
  create(input: PatientInput) {
    return requestWithMessage(api.post<ApiSuccess<Patient | null>>('/patients', toBody(input)));
  },
  /** PUT /patients/:id. Field `data` bisa null, sama seperti POST. */
  update(id: number, input: PatientInput) {
    return requestWithMessage(api.put<ApiSuccess<Patient | null>>(`/patients/${id}`, toBody(input)));
  },
  /** DELETE /patients/:id */
  remove(id: number) {
    return requestWithMessage(api.delete<ApiSuccess<{ id: number }>>(`/patients/${id}`));
  },
};
