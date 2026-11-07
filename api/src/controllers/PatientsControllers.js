const PatientsModels = require('../models/PatientsModels');

/* =========================================================
   Helper: response standar
   ========================================================= */
const success = (res, code, message, data = null) =>
  res.status(code).json({ success: true, message, data });

const fail = (res, code, message, error = null) =>
  res.status(code).json({ success: false, message, error });

// Jangan bocorkan detail error internal di produksi
const serverError = (res, label, error) => {
  console.error(`[${label}]`, error);
  const detail = process.env.NODE_ENV === 'production' ? null : error.message;
  return fail(res, 500, 'Server Error', detail);
};

// Constraint UNIQUE/NOT NULL dari SQLite -> 409
const isConstraintError = (error) =>
  error && typeof error.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT');

/* =========================================================
   Helper: validasi id & body
   ========================================================= */
const parseId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
};

// Mengembalikan { error } atau { data } (data sudah dibersihkan)
const validatePatientBody = (body) => {
  if (!body || typeof body !== 'object') {
    return { error: 'Body request kosong. Pastikan Content-Type: application/json' };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';

  const phone =
    typeof body.phone === 'string' || typeof body.phone === 'number'
      ? String(body.phone).trim()
      : '';
  const gender = body.gender;

  if (!name) return { error: 'name wajib diisi' };
  if (!phone) return { error: 'phone wajib diisi' };
  if (!['L', 'P'].includes(gender)) {
    return { error: 'gender wajib diisi dengan nilai L atau P' };
  }

  let birth_date = null;
  if (body.birth_date !== undefined && body.birth_date !== null && body.birth_date !== '') {
    if (typeof body.birth_date !== 'string' || !isValidDate(body.birth_date)) {
      return { error: 'birth_date harus berformat YYYY-MM-DD yang valid' };
    }
    birth_date = body.birth_date;
  }

  let address = null;
  if (body.address !== undefined && body.address !== null) {
    if (typeof body.address !== 'string') return { error: 'address harus berupa teks' };
    address = body.address.trim() || null;
  }

  return { data: { name, phone, gender, birth_date, address } };
};

/* =========================================================
   GET /api/patients — ambil semua pasien
   ========================================================= */
const getAllPatients = async (req, res) => {
  try {
    const patients = await PatientsModels.findAllPatients();
    success(res, 200, 'Berhasil mengambil semua data pasien', patients);
  } catch (error) {
    serverError(res, 'getAllPatients', error);
  }
};

/* =========================================================
   GET /api/patients/:id — ambil satu data pasien
   ========================================================= */
const getPatientByid = async (req, res) => {
  try {
    const patientId = parseId(req.params.id);
    if (!patientId) return fail(res, 400, 'Validasi gagal', 'id harus berupa bilangan bulat positif');

    const patient = await PatientsModels.findPatientsByid(patientId);
    if (!patient) return fail(res, 404, 'Data pasien tidak ditemukan');

    success(res, 200, 'Berhasil mengambil data pasien', patient);
  } catch (error) {
    serverError(res, 'getPatientByid', error);
  }
};

/* =========================================================
   GET /api/patients/name/:name — cari pasien berdasarkan nama
   ========================================================= */
const getPatientByname = async (req, res) => {
  try {
    const name = (req.params.name || '').trim();
    if (!name) return fail(res, 400, 'Validasi gagal', 'name wajib diisi');

    const patients = await PatientsModels.findPatientsByname(name);
    if (!patients || patients.length === 0) {
      return fail(res, 404, 'Data pasien tidak ditemukan');
    }

    success(res, 200, 'Berhasil mengambil data pasien', patients);
  } catch (error) {
    serverError(res, 'getPatientByname', error);
  }
};

/* =========================================================
   POST /api/patients — buat data pasien baru
   ========================================================= */
const createPatient = async (req, res) => {
  try {
    const { error, data } = validatePatientBody(req.body);
    if (error) return fail(res, 400, 'Validasi gagal', error);

    const created = await PatientsModels.createPatient(data);
    success(res, 201, 'Data pasien berhasil ditambahkan', created);
  } catch (error) {
    if (isConstraintError(error)) {
      return fail(res, 409, 'Data bentrok dengan data yang sudah ada', error.message);
    }
    serverError(res, 'createPatient', error);
  }
};

/* =========================================================
   PUT /api/patients/:id — update data pasien
   ========================================================= */
const updatePatient = async (req, res) => {
  try {
    const patientId = parseId(req.params.id);
    if (!patientId) return fail(res, 400, 'Validasi gagal', 'id harus berupa bilangan bulat positif');

    const { error, data } = validatePatientBody(req.body);
    if (error) return fail(res, 400, 'Validasi gagal', error);

    const updated = await PatientsModels.updatePatient(patientId, data);
    if (!updated) return fail(res, 404, 'Data pasien tidak ditemukan');

    success(res, 200, 'Data pasien berhasil diupdate', updated);
  } catch (error) {
    if (isConstraintError(error)) {
      return fail(res, 409, 'Data bentrok dengan data yang sudah ada', error.message);
    }
    serverError(res, 'updatePatient', error);
  }
};

/* =========================================================
   DELETE /api/patients/:id — hapus data pasien
   ========================================================= */
const deletePatient = async (req, res) => {
  try {
    const patientId = parseId(req.params.id);
    if (!patientId) return fail(res, 400, 'Validasi gagal', 'id harus berupa bilangan bulat positif');

    const deleted = await PatientsModels.deletePatient(patientId);
    if (!deleted) return fail(res, 404, 'Data pasien tidak ditemukan');

    success(res, 200, 'Data pasien berhasil dihapus secara permanen');
  } catch (error) {
    serverError(res, 'deletePatient', error);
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