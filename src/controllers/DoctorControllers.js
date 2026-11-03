const DoctorModels = require('../models/DoctorModels');

/* =========================================================
   Helper: standard response biar konsisten
 * ========================================================= */
const success = (res, code, message, data = null) =>
  res.status(code).json({ success: true, message, data });

const fail = (res, code, message, error = null) =>
  res.status(code).json({ success: false, message, error });

/* =========================================================
   GET /api/doctors — ambil semua dokter
========================================================= */
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await DoctorModels.findAllDoctors();
    success(res, 200, 'Berhasil mengambil semua data dokter klinik', doctors);
  } catch (error) {
    console.error('[getAllDoctors]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
   GET /api/doctors/:id — ambil satu data dokter
 * ========================================================= */
const getDoctorById = async (req, res) => {
  try {
    const doctor = await DoctorModels.findDoctorById(req.params.id);
    if (!doctor) return fail(res, 404, 'Data dokter tidak ditemukan');
    success(res, 200, 'Berhasil mengambil data dokter', doctor);
  } catch (error) {
    console.error('[getDoctorById]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
   POST /api/doctors — buat data dokter baru
 * ========================================================= */
const createDoctor = async (req, res) => {
  try {
    const { name, specialization} = req.body;

    if (!name || name.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'name wajib diisi');
    }
    if (!specialization) {
      return fail(res, 400, 'Validasi gagal', 'specialization wajib diisi');
    }

    const created = await DoctorModels.createDoctor(req.body);
    success(res, 201, 'Data dokter berhasil ditambahkan', created);
  } catch (error) {
    console.error('[createDoctor]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
    PUT /api/doctors/:id — update data dokter
 * ========================================================= */
const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, specialization } = req.body;

    if (!name || name.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'name wajib diisi');
    }
    if (!specialization) {
      return fail(res, 400, 'Validasi gagal', 'specialization wajib diisi');
    }

    const updated = await DoctorModels.updateDoctor(id, req.body);
    if (!updated) return fail(res, 404, 'Data dokter tidak ditemukan');

    success(res, 200, 'Data dokter berhasil diupdate', updated);
  } catch (error) {
    console.error('[updateDoctor]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
    DELETE /api/doctors/:id — hapus data dokter
 * ========================================================= */
const deleteDoctor = async (req, res) => {
  try {
    const deleted = await DoctorModels.deleteDoctor(req.params.id);
    if (!deleted) return fail(res, 404, 'Data dokter tidak ditemukan');

    success(res, 200, 'Data dokter berhasil dihapus secara permanen');
  } catch (error) {
    console.error('[deleteDoctor]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor
};