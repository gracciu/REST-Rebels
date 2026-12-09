const AppointmentModel = require('../models/AppointmentModel');

/* =========================================================
   Helper: standard response biar konsisten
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
 *  GET /api/appointments/:id — janji temu berdasarkan id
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

/* =============================================================
   GET /api/appointments/filter — janji temu berdasarkan filter 
/* ============================================================= */
const getFilteredAppointments = async (req, res) => {
  try {
    const { date, status, doctor_id, search } = req.query;

    // Memanggil fungsi model dengan parameter filter 
    const appointments = await AppointmentModel.findAppointmentsWithFilters({
      date: date || null,
      status: status || null,
      doctor_id: doctor_id || null,
      search: search || null
    });

    success(res, 200, 'Berhasil mengambil data janji temu berdasarkan filter', appointments);
  } catch (error) {
    console.error('[getFilteredAppointments]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};


/* =========================================================
 *  POST /api/Appointment — buat janji temu baru
 * ========================================================= */
const createAppointment = async (req, res) => {
  try {
    const { patients_id, doctors_id, appointment_date } = req.body;

    if (!patients_id || isNaN(patients_id)) {
      return fail(res, 400, 'Validasi gagal', 'patient_id wajib diisi dengan angka');
    }
    if (!doctors_id || isNaN(doctors_id)) {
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
 *  PUT /api/Appointements/: — update status janji temu
 * ========================================================= */
const updateAppointment = async (req, res) => {
  try {
    // Route memakai parameter :id (lihat AppointmentRoutes.js)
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
    DELETE /api/Appointment/:id — hapus janji temu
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

module.exports = {
  getAllAppointments,
  getAppointmentById, 
  getFilteredAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment
};