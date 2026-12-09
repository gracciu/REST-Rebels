import { api, request, requestWithMessage } from './api';
import type { ApiSuccess } from '../types/api';
import type { Doctor, DoctorInput } from '../types/doctor';

function toBody(input: DoctorInput) {
  return {
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim() || null,
    str_number: input.str_number.trim(),
  };
}

/** Route API memakai id dokter sebagai parameter. */
function doctorPath(id: number) {
  return `/doctors/${id}`;
}

export const doctorService = {
  /** GET /doctors. API belum mendukung pencarian, jadi penyaringan dilakukan di Web. */
  async getAll(params: { search?: string } = {}) {
    const doctors = await request(api.get<ApiSuccess<Doctor[]>>('/doctors'));
    const search = params.search?.toLowerCase();
    if (!search) return doctors;
    return doctors.filter((d) => `${d.name} ${d.email} ${d.str_number}`.toLowerCase().includes(search));
  },
  /** POST /doctors */
  create(input: DoctorInput) {
    return requestWithMessage(api.post<ApiSuccess<Doctor>>('/doctors', toBody(input)));
  },
  /** PUT /doctors/:id */
  update(id: number, input: DoctorInput) {
    return requestWithMessage(api.put<ApiSuccess<Doctor>>(doctorPath(id), toBody(input)));
  },
  /** DELETE /doctors/:id */
  remove(id: number) {
    return requestWithMessage(api.delete<ApiSuccess<null>>(doctorPath(id)));
  },
};
