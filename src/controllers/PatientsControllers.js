const PatientsModels = require('../models/PatientsModels');

/* =========================================================
Helper: standard response biar konsisten
========================================================= */
const success = (res, code, message, data = null) =>
  res.status(code).json({ success: true, message, data });

const fail = (res, code, message, error = null) =>
  res.status(code).json({ success: false, message, error });

/* =========================================================
   GET /api/patients — ambil semua pasien
  ========================================================= */
const getAllPatients = async (req, res) => {
  try {
    const patients = await PatientsModels.findAllPatients();
    success(res, 200, 'Berhasil mengambil semua data pasien', patients);
  } catch (error) {
    console.error('[getAllPatients]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
     GET /api/patients/:id — ambil satu data pasien
 * ========================================================= */
const getPatientByid = async (req, res) => {
  try {
    const patient = await PatientsModels.findPatientsByid(req.params.id);
    if (!patient) return fail(res, 404, 'Data pasien tidak ditemukan');
    success(res, 200, 'Berhasil mengambil data pasien', patient);
  } catch (error) {
    console.error('[getPatientByid]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
     GET /api/patients/:name — ambil satu data pasien
 * ========================================================= */
const getPatientByname = async (req, res) => {
  try {
    const patient = await PatientsModels.findPatientsByname(req.params.name);
    if (!patient) return fail(res, 404, 'Data pasien tidak ditemukan');
    success(res, 200, 'Berhasil mengambil data pasien', patient);
  } catch (error) {
    console.error('[getPatientByname]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
     POST /api/patients — buat data pasien baru
 * ========================================================= */
const createPatient = async (req, res) => {
  try {
    const { name, phone, gender } = req.body;

    if (!name || name.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'name wajib diisi');
    }
    if (!phone || phone.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'phone wajib diisi');
    }
    if (!gender || !['L', 'P'].includes(gender)) {
      return fail(res, 400, 'Validasi gagal', 'gender wajib diisi dengan nilai L atau P');
    }

    const created = await PatientsModels.createPatient(req.body);
    success(res, 201, 'Data pasien berhasil ditambahkan', created);
  } catch (error) {
    console.error('[createPatient]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
     PUT /api/patients/:name — update data pasien
 * ========================================================= */
const updatePatient = async (req, res) => {
  try {
    
    const { name,phone, gender } = req.body;

    if (!name || name.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'name wajib diisi');
    }
    if (!phone || phone.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'phone wajib diisi');
    }
    if (!gender || !['L', 'P'].includes(gender)) {
      return fail(res, 400, 'Validasi gagal', 'gender wajib bernilai L atau P');
    }

    const updated = await PatientsModels.updatePatient(req.params.id, req.body);
    if (!updated) return fail(res, 404, 'Data pasien tidak ditemukan');

    success(res, 200, 'Data pasien berhasil diupdate', updated);
  } catch (error) {
    console.error('[updatePatient]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
 *  DELETE /api/patients/:name — hapus data pasien
 * ========================================================= */
const deletePatient = async (req, res) => {
  try {
    const deleted = await PatientsModels.deletePatient(req.params.id);
    if (!deleted) return fail(res, 404, 'Data pasien tidak ditemukan');

    success(res, 200, 'Data pasien berhasil dihapus secara permanen');
  } catch (error) {
    console.error('[deletePatient]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

module.exports = {
  getAllPatients,
  getPatientByid,
  getPatientByname,
  createPatient,
  updatePatient,
  deletePatient
};