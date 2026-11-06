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

/** Route API memakai nama dokter sebagai parameter, bukan id. */
function doctorPath(name: string) {
  return `/Doctor/${encodeURIComponent(name)}`;
}

export const doctorService = {
  /** GET /Doctor. API belum mendukung pencarian, jadi penyaringan dilakukan di Web. */
  async getAll(params: { search?: string } = {}) {
    const doctors = await request(api.get<ApiSuccess<Doctor[]>>('/Doctor'));
    const search = params.search?.toLowerCase();
    if (!search) return doctors;
    return doctors.filter((d) => `${d.name} ${d.email} ${d.str_number}`.toLowerCase().includes(search));
  },
  /** POST /Doctor */
  create(input: DoctorInput) {
    return requestWithMessage(api.post<ApiSuccess<Doctor>>('/Doctor', toBody(input)));
  },
  /** PUT /Doctor/:name */
  update(name: string, input: DoctorInput) {
    return requestWithMessage(api.put<ApiSuccess<Doctor>>(doctorPath(name), toBody(input)));
  },
  /** DELETE /Doctor/:name */
  remove(name: string) {
    return requestWithMessage(api.delete<ApiSuccess<null>>(doctorPath(name)));
  },
};
