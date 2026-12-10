import { api, request, requestWithMessage } from './api';
import type { ApiSuccess } from '../types/api';
import type { Patient, PatientInput } from '../types/patient';

// Ubah data form jadi body untuk API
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
  // GET /patients, pencarian di sisi Web
  getAll() {
    return request(api.get<ApiSuccess<Patient[]>>('/patients'));
  },
  // GET /patients/:id
  getById(id: number) {
    return request(api.get<ApiSuccess<Patient>>(`/patients/${id}`));
  },
  // POST /patients
  create(input: PatientInput) {
    return requestWithMessage(api.post<ApiSuccess<Patient | null>>('/patients', toBody(input)));
  },
  // PUT /patients/:id
  update(id: number, input: PatientInput) {
    return requestWithMessage(api.put<ApiSuccess<Patient | null>>(`/patients/${id}`, toBody(input)));
  },
  // DELETE /patients/:id
  remove(id: number) {
    return requestWithMessage(api.delete<ApiSuccess<{ id: number }>>(`/patients/${id}`));
  },
};
