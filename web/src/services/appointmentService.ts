import { api, request, requestWithMessage } from './api';
import type { ApiSuccess } from '../types/api';
import type { Appointment, AppointmentFilter, AppointmentInput, AppointmentStatus } from '../types/appointment';

// Bentuk data janji temu dari API
interface ApiAppointment {
  // isinya id janji temu
  Queue: number;
  appointment_date: string;
  appointment_time: string | null;
  status: string;
  patientname: string | null;
  doctorname: string | null;
  complaint?: string | null;
  patients_id?: number | string | null;
  doctors_id?: number | string | null;
}

// id yang kosong diisi 0
function toId(value: number | string | null | undefined): number {
  return value === null || value === undefined ? 0 : Number(value);
}

// Ubah nama field API ke nama field di Web
function fromApi(raw: ApiAppointment): Appointment {
  return {
    id: raw.Queue,
    queue_number: raw.Queue,
    patient_id: toId(raw.patients_id),
    doctor_id: toId(raw.doctors_id),
    appointment_date: raw.appointment_date,
    appointment_time: raw.appointment_time,
    complaint: raw.complaint ?? null,
    // status dipakai apa adanya dari API
    status: raw.status as AppointmentStatus,
    created_at: '',
    updated_at: '',
    patient_name: raw.patientname ?? '',
    medical_record_no: '',
    doctor_name: raw.doctorname ?? '',
    doctor_specialization: '',
  };
}

// Data yang dikirim ke API (nomor antrean dan status diisi sistem)
function toBody(input: AppointmentInput) {
  return {
    patients_id: input.patient_id,
    doctors_id: input.doctor_id,
    appointment_date: input.appointment_date,
    appointment_time: input.appointment_time,
    complaint: input.complaint.trim() || null,
  };
}

export const appointmentService = {
  // GET /appointments/filter, filter pasien masih di sisi Web
  async getAll(filter: AppointmentFilter = {}) {
    const params: Record<string, string | number> = {};
    if (filter.date) params.date = filter.date;
    if (filter.status) params.status = filter.status;
    if (filter.doctor_id) params.doctor_id = filter.doctor_id;
    const rows = await request(api.get<ApiSuccess<ApiAppointment[]>>('/appointments/filter', { params }));
    const list = rows.map(fromApi);
    return filter.patient_id ? list.filter((a) => a.patient_id === filter.patient_id) : list;
  },
  // GET /appointments/:id
  async getById(id: number) {
    return fromApi(await request(api.get<ApiSuccess<ApiAppointment>>(`/appointments/${id}`)));
  },
  // POST /appointments
  async create(input: AppointmentInput) {
    const res = await requestWithMessage(api.post<ApiSuccess<ApiAppointment>>('/appointments', toBody(input)));
    return { ...res, data: fromApi(res.data) };
  },
  // PUT /appointments/:id
  async update(id: number, input: AppointmentInput) {
    const res = await requestWithMessage(api.put<ApiSuccess<ApiAppointment>>(`/appointments/${id}`, toBody(input)));
    return { ...res, data: fromApi(res.data) };
  },
  // PATCH /appointments/:id/status
  async updateStatus(id: number, status: AppointmentStatus) {
    const res = await requestWithMessage(api.patch<ApiSuccess<ApiAppointment>>(`/appointments/${id}/status`, { status }));
    return { ...res, data: fromApi(res.data) };
  },
  // DELETE /appointments/:id (route belum dipasang di API)
  remove(id: number) {
    return requestWithMessage(api.delete<ApiSuccess<null>>(`/appointments/${id}`));
  },
};
