const AppointmentModel = require('../models/AppointmentModel');

const success = (res, code, message, data = null) =>
  res.status(code).json({ success: true, message, data });

const fail = (res, code, message, error = null) =>
  res.status(code).json({ success: false, message, error });

/* GET /api/appointments */
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await AppointmentModel.findAllAppointments();
    success(res, 200, 'Berhasil mengambil semua data janji temu klinik', appointments);
  } catch (error) {
    console.error('[getAllAppointments]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* GET /api/appointments/:id */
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

/* GET /api/appointments/filter */
const getFilteredAppointments = async (req, res) => {
  try {
    const { date, status, doctor_id, search } = req.query;

    const appointments = await AppointmentModel.findAppointmentsWithFilters({
      date: date || null,
      status: status || null,
      doctor_id: doctor_id || null,
      search: search || null,
    });

    success(res, 200, 'Berhasil mengambil data janji temu berdasarkan filter', appointments);
  } catch (error) {
    console.error('[getFilteredAppointments]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* POST /api/appointments */
const createAppointment = async (req, res) => {
  try {
    const { patients_id, doctors_id, appointment_date, complaint } = req.body;

    if (!patients_id || isNaN(patients_id)) {
      return fail(res, 400, 'Validasi gagal', 'patients_id wajib diisi dengan angka');
    }
    if (!doctors_id || isNaN(doctors_id)) {
      return fail(res, 400, 'Validasi gagal', 'doctors_id wajib diisi dengan angka');
    }
    if (!appointment_date || appointment_date.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'appointment_date wajib diisi (format: YYYY-MM-DD)');
    }
    if (!complaint || complaint.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'complaint (keluhan) wajib diisi');
    }

    const created = await AppointmentModel.createAppointment(req.body);
    success(res, 201, 'Janji temu berhasil dijadwalkan', created);
  } catch (error) {
    console.error('[createAppointment]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* PUT /api/appointments/:id */
const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { patients_id, doctors_id, appointment_date } = req.body;

    if (patients_id !== undefined && isNaN(patients_id)) {
      return fail(res, 400, 'Validasi gagal', 'patients_id harus berupa angka');
    }
    if (doctors_id !== undefined && isNaN(doctors_id)) {
      return fail(res, 400, 'Validasi gagal', 'doctors_id harus berupa angka');
    }
    if (appointment_date !== undefined && appointment_date.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'appointment_date tidak boleh kosong');
    }

    const updated = await AppointmentModel.updateAppointment(id, req.body);
    if (!updated) return fail(res, 404, 'Janji temu tidak ditemukan');

    success(res, 200, 'Data janji temu berhasil diperbarui', updated);
  } catch (error) {
    console.error('[updateAppointment]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* PATCH /api/appointments/:id/status */
const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || status.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'status wajib diisi');
    }

    const updated = await AppointmentModel.updateAppointmentStatus(id, status);
    if (!updated) return fail(res, 404, 'Janji temu tidak ditemukan');

    success(res, 200, 'Status janji temu berhasil diperbarui', updated);
  } catch (error) {
    console.error('[updateAppointmentStatus]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* DELETE /api/appointments/:id */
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

/* GET /api/dashboard/summary */
const getDashboardSummary = async (req, res) => {
  try {
    const todayWIB = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
    const targetDate = req.query.date || todayWIB;

    const summary = await AppointmentModel.getDashboardSummary(targetDate);
    success(res, 200, 'Berhasil mengambil ringkasan dashboard', summary);
  } catch (error) {
    console.error('[getDashboardSummary]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

module.exports = {
  getAllAppointments,
  getAppointmentById,
  getFilteredAppointments,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
  deleteAppointment,
  getDashboardSummary,
};
