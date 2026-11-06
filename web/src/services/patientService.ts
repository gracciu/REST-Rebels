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
  /** GET /patients?search= */
  getAll(search = '') {
    return request(api.get<ApiSuccess<Patient[]>>('/patients', { params: search ? { search } : {} }));
  },
  /** GET /patients/:id */
  getById(id: number) {
    return request(api.get<ApiSuccess<Patient>>(`/patients/${id}`));
  },
  /** POST /patients. Field `data` bisa null: API saat ini tidak selalu mengembalikan data yang tersimpan. */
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
