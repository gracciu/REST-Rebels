const AppointmentModel = require('../models/AppointmentModel');

/* =========================================================
 *  Helper: standard response biar konsisten
 * ========================================================= */
const success = (res, code, message, data = null) =>
  res.status(code).json({ success: true, message, data });

const fail = (res, code, message, error = null) =>
  res.status(code).json({ success: false, message, error });

/* =========================================================
 *  GET /api/Appointments — semua janji temu
 /* ========================================================= */
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await AppointmentModel.findAllAppointments();
    success(res, 200, 'Berhasil mengambil semua data janji temu klinik', appointments);
  } catch (error) {
    console.error('[getAllAppointments]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
 *  GET /api/Appointments/:id — satu janji temu
 * ========================================================= */
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await AppointmentModel.findAppointmentById(req.params.id);
    if (!appointment) return fail(res, 404, 'Janji temu tidak ditemukan');
    success(res, 200, 'Berhasil mengambil data janji temu', appointment);
  } catch (error) {
    console.error('[getAppointmentById]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
 *  POST /api/Appointment — buat janji temu baru
 * ========================================================= */
const createAppointment = async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_date } = req.body;

    if (!patient_id || isNaN(patient_id)) {
      return fail(res, 400, 'Validasi gagal', 'patient_id wajib diisi dengan angka');
    }
    if (!doctor_id || isNaN(doctor_id)) {
      return fail(res, 400, 'Validasi gagal', 'doctor_id wajib diisi dengan angka');
    }
    if (!appointment_date || appointment_date.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'appointment_date wajib diisi (format: YYYY-MM-DD)');
    }

     const created = await AppointmentModel.createAppointment(req.body);
    success(res, 201, 'Janji temu berhasil dijadwalkan', created);
  } catch (error) {
    console.error('[createAppointment]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
 *  PUT /api/Appointements/:id — update status janji temu
 * ========================================================= */
const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validasi status
     if (!status || status.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'status wajib diisi (contoh: Confirmed / Cancelled)');
    }

    const updated = await AppointmentModel.updateAppointmentStatus(id, status);
    if (!updated) return fail(res, 404, 'janji temu tidak ditemukan');

    success(res, 200, 'Status berhasil diupdate', updated);
  } catch (error) {
    console.error('[updateAppointment]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
 *  DELETE /api/Appointment/:id — hapus janji temu
 * ========================================================= */
const deleteAppointment = async (req, res) => {
  try {
    const deleted = await AppointmentModel.deleteAppointment(req.params.id);
    if (!deleted) return fail(res, 404, 'Janji temu tidak ditemukan');

    success(res, 200, 'Data janji temu berhasil dihapus secara permanen');
  } catch (error) {
    console.error('[deleteAppointment]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
 *  POST /api/Appointments/bulk — kelompok janji temu sekaligus
 * ========================================================= */
const bulkCreateAppointments = async (req, res) => {
  try {
    const { appointments } = req.body;

    if (!Array.isArray(appointments) || appointments.length === 0) {
      return fail(
        res,
        400,
        'Validasi gagal',
        'appointments harus berupa array yang tidak kosong'
      );
    }

     for (const [index, appItem] of appointments.entries()) {
      if (!appItem || !appItem.patient_id || typeof appItem.patient_id !== 'number') {
        return fail(
          res,
          400,
          'Validasi gagal',
          `appointments[${index}].patient_id wajib angka`
        );
      }
      if (!appItem.doctor_id || typeof appItem.doctor_id !== 'number') {
        return fail(
          res,
          400,
          'Validasi gagal',
          `appointments[${index}].doctor_id wajib angka`
        );
      }
      if (!appItem.appointment_date || typeof appItem.appointment_date !== 'string' || appItem.appointment_date.trim() === '') {
        return fail(
          res,
          400,
          'Validasi gagal',
          `appointments[${index}].appointment_date wajib diisi teks`
        );
      }
    }

    const created = await AppointmentModel.bulkCreateAppointments(appointments);

    success(
      res,
      201,
      `${created.length} jadwal janji temu berhasil dibuat sekaligus`,
      created
    );
  } catch (error) {
    console.error('[bulkCreateAppointments]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

module.exports = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  bulkCreateAppointments
};