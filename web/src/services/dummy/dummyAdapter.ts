/* =========================================================
 * ⚠️ ADAPTER DATA DUMMY — HANYA UNTUK PREVIEW UI
 * Menggantikan request HTTP Axios dengan data di memori browser
 * ketika VITE_USE_DUMMY_DATA=true. Perubahan data hilang saat
 * halaman dimuat ulang dan TIDAK menyentuh database.
 * Bentuk respons mengikuti kontrak API sementara (PROVISIONAL):
 *   sukses: { success: true, message, data }
 *   gagal : { success: false, message, error, errors? }
 * ========================================================= */
import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import type { Appointment, AppointmentStatus } from '../../types/appointment';
import type { Patient } from '../../types/patient';
import { todayIso } from '../../utils/format';
import { DUMMY_APPOINTMENTS, DUMMY_DOCTORS, DUMMY_PATIENTS, type AppointmentRecord, type DummyDoctor } from './dummyData';

const db = {
  patients: DUMMY_PATIENTS.map((p) => ({ ...p })),
  doctors: DUMMY_DOCTORS.map((d) => ({ ...d })),
  appointments: DUMMY_APPOINTMENTS.map((a) => ({ ...a })),
};

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  waiting: 'Menunggu',
  called: 'Dipanggil',
  done: 'Selesai',
  cancelled: 'Dibatalkan',
};
const TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  waiting: ['called', 'cancelled'],
  called: ['done', 'cancelled'],
  done: [],
  cancelled: [],
};

type Body = Record<string, unknown>;

class HttpError extends Error {
  status: number;
  detail: string | null;
  errors?: Record<string, string>;
  constructor(status: number, message: string, detail: string | null = null, errors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.detail = detail;
    this.errors = errors;
  }
}

const nextId = (list: { id: number }[]) => list.reduce((max, x) => Math.max(max, x.id), 0) + 1;
const stamp = () => new Date().toISOString();
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const optional = (v: unknown) => str(v) || null;

function validationError(errors: Record<string, string>): never {
  throw new HttpError(400, 'Validasi gagal', Object.values(errors)[0], errors);
}

function findPatient(id: number) {
  const p = db.patients.find((x) => x.id === id);
  if (!p) throw new HttpError(404, 'Pasien tidak ditemukan', `Pasien dengan id ${id} tidak ditemukan`);
  return p;
}
function findDoctor(id: number) {
  const d = db.doctors.find((x) => x.id === id);
  if (!d) throw new HttpError(404, 'Dokter tidak ditemukan', `Dokter dengan id ${id} tidak ditemukan`);
  return d;
}
function findAppointment(id: number) {
  const a = db.appointments.find((x) => x.id === id);
  if (!a) throw new HttpError(404, 'Janji temu tidak ditemukan', `Janji temu dengan id ${id} tidak ditemukan`);
  return a;
}

function withRelations(a: AppointmentRecord): Appointment {
  const p = db.patients.find((x) => x.id === a.patient_id);
  const d = db.doctors.find((x) => x.id === a.doctor_id);
  return {
    ...a,
    patient_name: p?.name ?? '-',
    medical_record_no: p?.medical_record_no ?? '-',
    doctor_name: d?.name ?? '-',
    doctor_specialization: d?.specialization ?? '-',
  };
}

/* ---------- Pasien ---------- */
function patientPayload(body: Body, current?: Patient) {
  const data = {
    nik: str(body.nik ?? current?.nik),
    name: str(body.name ?? current?.name),
    gender: (body.gender ?? current?.gender) as Patient['gender'],
    birth_date: str(body.birth_date ?? current?.birth_date),
    phone: body.phone === undefined ? (current?.phone ?? null) : optional(body.phone),
    address: body.address === undefined ? (current?.address ?? null) : optional(body.address),
  };
  const errors: Record<string, string> = {};
  if (!/^\d{16}$/.test(data.nik)) errors.nik = 'NIK wajib berupa 16 digit angka';
  if (data.name.length < 3) errors.name = 'Nama pasien wajib diisi (minimal 3 karakter)';
  if (data.gender !== 'L' && data.gender !== 'P') errors.gender = 'Jenis kelamin harus L atau P';
  if (!data.birth_date) errors.birth_date = 'Tanggal lahir wajib diisi';
  if (Object.keys(errors).length) validationError(errors);
  return data;
}

/* ---------- Dokter ---------- */
function doctorPayload(body: Body, current?: DummyDoctor) {
  const data = {
    name: str(body.name ?? current?.name),
    email: str(body.email ?? current?.email),
    specialization: current?.specialization ?? '-',
    phone: body.phone === undefined ? (current?.phone ?? null) : optional(body.phone),
    str_number: str(body.str_number ?? current?.str_number),
  };
  const errors: Record<string, string> = {};
  if (data.name.length < 3) errors.name = 'Nama dokter wajib diisi (minimal 3 karakter)';
  if (!data.email) errors.email = 'Email wajib diisi';
  if (!data.str_number) errors.str_number = 'No. STR wajib diisi';
  if (Object.keys(errors).length) validationError(errors);
  return data;
}

/* ---------- Janji temu ---------- */
function appointmentPayload(body: Body, current?: AppointmentRecord) {
  const data = {
    patient_id: Number(body.patient_id ?? current?.patient_id),
    doctor_id: Number(body.doctor_id ?? current?.doctor_id),
    appointment_date: str(body.appointment_date ?? current?.appointment_date),
    complaint: body.complaint === undefined ? (current?.complaint ?? null) : optional(body.complaint),
  };
  const errors: Record<string, string> = {};
  if (!data.patient_id) errors.patient_id = 'Pasien wajib dipilih';
  if (!data.doctor_id) errors.doctor_id = 'Dokter wajib dipilih';
  if (!data.appointment_date) errors.appointment_date = 'Tanggal kunjungan wajib diisi';
  else if (data.appointment_date < todayIso() && data.appointment_date !== current?.appointment_date)
    errors.appointment_date = 'Tanggal kunjungan tidak boleh sebelum hari ini';
  if (Object.keys(errors).length) validationError(errors);
  findPatient(data.patient_id);
  findDoctor(data.doctor_id);
  const duplicate = db.appointments.some(
    (a) =>
      a.id !== current?.id &&
      a.patient_id === data.patient_id &&
      a.doctor_id === data.doctor_id &&
      a.appointment_date === data.appointment_date &&
      (a.status === 'waiting' || a.status === 'called'),
  );
  if (duplicate) {
    throw new HttpError(409, 'Janji temu ganda', 'Pasien sudah memiliki janji temu aktif dengan dokter ini pada tanggal tersebut');
  }
  return data;
}

function nextQueueNumber(doctorId: number, date: string) {
  return (
    db.appointments
      .filter((a) => a.doctor_id === doctorId && a.appointment_date === date)
      .reduce((max, a) => Math.max(max, a.queue_number), 0) + 1
  );
}

/* ---------- Router sederhana ---------- */
type Result = { status: number; message: string; data: unknown };

function handle(method: string, path: string, params: Record<string, unknown>, body: Body): Result {
  const seg = path.replace(/^\/+|\/+$/g, '').split('/');
  const id = seg[1] !== undefined ? Number(seg[1]) : undefined;
  const q = (k: string) => (params[k] === undefined || params[k] === '' ? undefined : String(params[k]));

  // GET /dashboard/summary
  if (seg[0] === 'dashboard' && seg[1] === 'summary' && method === 'get') {
    const today = todayIso();
    const todays = db.appointments.filter((a) => a.appointment_date === today);
    const count = (s: AppointmentStatus) => todays.filter((a) => a.status === s).length;
    return {
      status: 200,
      message: 'Berhasil mengambil ringkasan dashboard',
      data: {
        date: today,
        total_patients: db.patients.length,
        total_doctors: db.doctors.length,
        active_doctors: db.doctors.length,
        total_appointments: db.appointments.length,
        today_queue: {
          total: todays.length,
          waiting: count('waiting'),
          called: count('called'),
          done: count('done'),
          cancelled: count('cancelled'),
        },
      },
    };
  }

  if (seg[0] === 'patients') {
    if (id === undefined && method === 'get') {
      const s = q('search')?.toLowerCase();
      const list = db.patients
        .filter((p) => !s || `${p.name} ${p.nik} ${p.medical_record_no}`.toLowerCase().includes(s))
        .sort((a, b) => b.id - a.id);
      return { status: 200, message: 'Berhasil mengambil data pasien', data: list };
    }
    if (id === undefined && method === 'post') {
      const data = patientPayload(body);
      if (db.patients.some((p) => p.nik === data.nik))
        throw new HttpError(409, 'NIK sudah terdaftar', `Pasien dengan NIK ${data.nik} sudah ada`);
      const newId = nextId(db.patients);
      const patient: Patient = {
        id: newId,
        medical_record_no: `RM-${String(newId).padStart(6, '0')}`,
        ...data,
        created_at: stamp(),
        updated_at: stamp(),
      };
      db.patients.push(patient);
      return { status: 201, message: 'Pasien berhasil ditambahkan', data: patient };
    }
    if (id !== undefined) {
      const patient = findPatient(id);
      if (method === 'get') return { status: 200, message: 'Berhasil mengambil detail pasien', data: patient };
      if (method === 'put') {
        const data = patientPayload(body, patient);
        if (db.patients.some((p) => p.nik === data.nik && p.id !== id))
          throw new HttpError(409, 'NIK sudah terdaftar', `NIK ${data.nik} sudah dipakai pasien lain`);
        Object.assign(patient, data, { updated_at: stamp() });
        return { status: 200, message: 'Data pasien berhasil diperbarui', data: patient };
      }
      if (method === 'delete') {
        const total = db.appointments.filter((a) => a.patient_id === id).length;
        if (total > 0) throw new HttpError(409, 'Pasien tidak dapat dihapus', `Pasien masih memiliki ${total} data janji temu`);
        db.patients = db.patients.filter((p) => p.id !== id);
        return { status: 200, message: 'Pasien berhasil dihapus', data: { id } };
      }
    }
  }

  if (seg[0] === 'Doctor') {
    if (seg[1] === undefined && method === 'get') {
      const list = [...db.doctors].sort((a, b) => a.name.localeCompare(b.name));
      return { status: 200, message: 'Berhasil mengambil data dokter', data: list };
    }
    if (seg[1] === undefined && method === 'post') {
      const doctor: DummyDoctor = { id: nextId(db.doctors), ...doctorPayload(body) };
      db.doctors.push(doctor);
      return { status: 201, message: 'Dokter berhasil ditambahkan', data: doctor };
    }
    if (seg[1] !== undefined) {
      const name = decodeURIComponent(seg[1]);
      const doctor = db.doctors.find((d) => d.name === name);
      if (!doctor) throw new HttpError(404, 'Dokter tidak ditemukan', `Dokter ${name} tidak ditemukan`);
      if (method === 'get') return { status: 200, message: 'Berhasil mengambil detail dokter', data: doctor };
      if (method === 'put') {
        Object.assign(doctor, doctorPayload(body, doctor));
        return { status: 200, message: 'Data dokter berhasil diperbarui', data: doctor };
      }
      if (method === 'delete') {
        const total = db.appointments.filter((a) => a.doctor_id === doctor.id).length;
        if (total > 0)
          throw new HttpError(409, 'Dokter tidak dapat dihapus', `Dokter masih memiliki ${total} data janji temu.`);
        db.doctors = db.doctors.filter((d) => d.id !== doctor.id);
        return { status: 200, message: 'Dokter berhasil dihapus', data: null };
      }
    }
  }

  if (seg[0] === 'appointments') {
    if (id === undefined && method === 'get') {
      const date = q('date');
      const status = q('status');
      const doctorId = q('doctor_id');
      const patientId = q('patient_id');
      const list = db.appointments
        .filter((a) => !date || a.appointment_date === date)
        .filter((a) => !status || a.status === status)
        .filter((a) => !doctorId || a.doctor_id === Number(doctorId))
        .filter((a) => !patientId || a.patient_id === Number(patientId))
        .sort(
          (a, b) =>
            b.appointment_date.localeCompare(a.appointment_date) || a.doctor_id - b.doctor_id || a.queue_number - b.queue_number,
        )
        .map(withRelations);
      return { status: 200, message: 'Berhasil mengambil data janji temu', data: list };
    }
    if (id === undefined && method === 'post') {
      const data = appointmentPayload(body);
      const record: AppointmentRecord = {
        id: nextId(db.appointments),
        ...data,
        queue_number: nextQueueNumber(data.doctor_id, data.appointment_date),
        status: 'waiting',
        created_at: stamp(),
        updated_at: stamp(),
      };
      db.appointments.push(record);
      return { status: 201, message: 'Janji temu berhasil dibuat', data: withRelations(record) };
    }
    if (id !== undefined) {
      const record = findAppointment(id);
      if (seg[2] === 'status' && method === 'patch') {
        const status = body.status as AppointmentStatus;
        if (!(status in STATUS_LABEL)) validationError({ status: 'Status tidak valid' });
        if (!TRANSITIONS[record.status].includes(status))
          throw new HttpError(
            409,
            'Perubahan status tidak diizinkan',
            `Status tidak dapat diubah dari ${STATUS_LABEL[record.status]} ke ${STATUS_LABEL[status]}`,
          );
        Object.assign(record, { status, updated_at: stamp() });
        return { status: 200, message: `Status janji temu diubah menjadi ${STATUS_LABEL[status]}`, data: withRelations(record) };
      }
      if (method === 'get') return { status: 200, message: 'Berhasil mengambil detail janji temu', data: withRelations(record) };
      if (method === 'put') {
        if (record.status !== 'waiting')
          throw new HttpError(
            409,
            'Janji temu tidak dapat diubah',
            `Hanya janji temu berstatus Menunggu yang dapat diubah (status saat ini: ${STATUS_LABEL[record.status]})`,
          );
        const data = appointmentPayload(body, record);
        const moved = data.doctor_id !== record.doctor_id || data.appointment_date !== record.appointment_date;
        Object.assign(record, data, {
          queue_number: moved ? nextQueueNumber(data.doctor_id, data.appointment_date) : record.queue_number,
          updated_at: stamp(),
        });
        return { status: 200, message: 'Janji temu berhasil diperbarui', data: withRelations(record) };
      }
      if (method === 'delete') {
        if (record.status !== 'waiting' && record.status !== 'cancelled')
          throw new HttpError(
            409,
            'Janji temu tidak dapat dihapus',
            `Janji temu berstatus ${STATUS_LABEL[record.status]} disimpan sebagai riwayat kunjungan`,
          );
        db.appointments = db.appointments.filter((a) => a.id !== id);
        return { status: 200, message: 'Janji temu berhasil dihapus', data: { id } };
      }
    }
  }

  throw new HttpError(404, 'Endpoint tidak ditemukan', `${method.toUpperCase()} /${seg.join('/')} tidak tersedia`);
}

/** Adapter Axios yang menjawab request dari data dummy (dengan jeda agar loading state terlihat). */
export const dummyAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
  await new Promise((resolve) => setTimeout(resolve, 350));
  const method = (config.method ?? 'get').toLowerCase();
  const body: Body = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : (config.data ?? {});
  const params = (config.params ?? {}) as Record<string, unknown>;

  const respond = (status: number, data: unknown): AxiosResponse => ({
    data,
    status,
    statusText: String(status),
    headers: {},
    config,
  });

  try {
    const r = handle(method, config.url ?? '', params, body);
    return respond(r.status, { success: true, message: r.message, data: r.data });
  } catch (err) {
    const e = err instanceof HttpError ? err : new HttpError(500, 'Server Error', String(err));
    const response = respond(e.status, {
      success: false,
      message: e.message,
      error: e.detail,
      ...(e.errors ? { errors: e.errors } : {}),
    });
    throw new AxiosError(e.message, AxiosError.ERR_BAD_REQUEST, config, null, response);
  }
};
