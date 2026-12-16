import axiosClient from '../api/axiosClient';
import { Appointment, AppointmentStatus } from '../types';

// Bentuk data janji temu dari API
interface ApiAppointment {
  id: number;
  queue_number: number;
  patients_id: number;
  doctors_id: number;
  appointment_date: string;
  appointment_time: string | null;
  complaint: string | null;
  status: AppointmentStatus;
}

// Ubah nama field API ke nama field di Mobile
function fromApi(raw: ApiAppointment): Appointment {
  return {
    id: raw.id,
    doctor_id: Number(raw.doctors_id),
    appointment_date: raw.appointment_date,
    appointment_time: (raw.appointment_time ?? '').slice(0, 5),
    complaint: raw.complaint ?? '',
    queue_number: raw.queue_number,
    status: raw.status,
  };
}

export type AppointmentInput = Pick<Appointment, 'doctor_id' | 'appointment_date' | 'appointment_time' | 'complaint'>;

export const appointmentService = {
  // GET /appointments/filter
  // API belum bisa filter per pasien, jadi disaring di HP
  async getByPatient(patientId: number): Promise<Appointment[]> {
    const res = await axiosClient.get('/appointments/filter');
    const rows: ApiAppointment[] = res.data.data ?? [];
    return rows.filter((r) => Number(r.patients_id) === patientId).map(fromApi);
  },
  // POST /appointments
  async create(patientId: number, data: AppointmentInput): Promise<Appointment> {
    const res = await axiosClient.post('/appointments', {
      patients_id: patientId,
      doctors_id: data.doctor_id,
      appointment_date: data.appointment_date,
      appointment_time: data.appointment_time,
      complaint: data.complaint,
    });
    return fromApi(res.data.data);
  },
  // PUT /appointments/:id
  async update(id: number, data: Pick<Appointment, 'appointment_date' | 'appointment_time' | 'complaint'>): Promise<Appointment> {
    const res = await axiosClient.put(`/appointments/${id}`, data);
    return fromApi(res.data.data);
  },
  // PATCH /appointments/:id/status
  async cancel(id: number): Promise<Appointment> {
    const res = await axiosClient.patch(`/appointments/${id}/status`, { status: 'cancelled' });
    return fromApi(res.data.data);
  },
};
