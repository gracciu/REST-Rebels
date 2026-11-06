import { api, request, requestWithMessage } from './api';
import type { ApiSuccess } from '../types/api';
import type { Appointment, AppointmentFilter, AppointmentInput, AppointmentStatus } from '../types/appointment';

/** Nomor antrean dan status tidak dikirim: keduanya ditentukan sistem. */
function toBody(input: AppointmentInput) {
  return {
    patient_id: input.patient_id,
    doctor_id: input.doctor_id,
    appointment_date: input.appointment_date,
    appointment_time: input.appointment_time,
    complaint: input.complaint.trim() || null,
  };
}

export const appointmentService = {
  /** GET /appointments?date=&status=&doctor_id=&patient_id= */
  getAll(filter: AppointmentFilter = {}) {
    const params: Record<string, string | number> = {};
    if (filter.date) params.date = filter.date;
    if (filter.status) params.status = filter.status;
    if (filter.doctor_id) params.doctor_id = filter.doctor_id;
    if (filter.patient_id) params.patient_id = filter.patient_id;
    return request(api.get<ApiSuccess<Appointment[]>>('/appointments', { params }));
  },
  /** GET /appointments/:id */
  getById(id: number) {
    return request(api.get<ApiSuccess<Appointment>>(`/appointments/${id}`));
  },
  /** POST /appointments — nomor antrean dibuat otomatis oleh server */
  create(input: AppointmentInput) {
    return requestWithMessage(api.post<ApiSuccess<Appointment>>('/appointments', toBody(input)));
  },
  /** PUT /appointments/:id */
  update(id: number, input: AppointmentInput) {
    return requestWithMessage(api.put<ApiSuccess<Appointment>>(`/appointments/${id}`, toBody(input)));
  },
  /** PATCH /appointments/:id/status */
  updateStatus(id: number, status: AppointmentStatus) {
    return requestWithMessage(api.patch<ApiSuccess<Appointment>>(`/appointments/${id}/status`, { status }));
  },
  /** DELETE /appointments/:id — hanya status Menunggu atau Dibatalkan */
  remove(id: number) {
    return requestWithMessage(api.delete<ApiSuccess<{ id: number }>>(`/appointments/${id}`));
  },
};
