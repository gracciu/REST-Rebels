const DoctorModels = require('../models/DoctorModels');

/* =========================================================
   Helper: standard response biar konsisten
 * ========================================================= */
const success = (res, code, message, data = null) =>
  res.status(code).json({ success: true, message, data });

const fail = (res, code, message, error = null) =>
  res.status(code).json({ success: false, message, error });

// Kolom email bersifat UNIQUE di tabel doctors
const isEmailTaken = (error) =>
  error && error.code === 'SQLITE_CONSTRAINT' && /doctors\.email/.test(error.message);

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
    const{id} = req.params;
    const doctor = await DoctorModels.findDoctorById(id);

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
    const { name, email, phone, str_number } = req.body;

    // Validasi wajib untuk name
    if (!name || name.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'name wajib diisi');
    }

    // Validasi wajib untuk email
    if (!email || email.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'email wajib diisi');
    }

    // Validasi wajib untuk str_number
    // FIX: String() agar tidak error kalau str_number dikirim sebagai angka
    if (!str_number || String(str_number).trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'str_number wajib diisi');
    }

    // Eksekusi pembuatan data dokter ke database
    const created = await DoctorModels.createDoctor(req.body);
    success(res, 201, 'Dokter berhasil dibuat', created);
  } catch (error) {
    if (isEmailTaken(error)) {
      return fail(res, 409, 'Data bentrok dengan data yang sudah ada', 'email sudah dipakai dokter lain');
    }
    console.error('[createDoctor]', error);
    fail(res, 500, 'Server Error', error.message);
  }
};

/* =========================================================
    PUT /api/doctors/:id — update data dokter
 * ========================================================= */
const updateDoctor = async (req, res) => {
  try {
    const { name,email, phone, str_number } = req.body;

    if (!name || name.trim() === '') {
      return fail(res, 400, 'Validasi gagal', 'nama wajib diisi');
    }
    if (!email) {
      return fail(res, 400, 'Validasi gagal', 'email wajib diisi');
    }
    // FIX: validasi phone dihapus agar konsisten dengan create (phone opsional)
    if (!str_number) {
      return fail(res, 400, 'Validasi gagal', 'str_number wajib diisi');
    }

    const updated = await DoctorModels.updateDoctor(req.params.id,req.body);
    if (!updated) return fail(res, 404, 'Data dokter tidak ditemukan');

    success(res, 200, 'Data dokter berhasil diupdate', updated);
  } catch (error) {
    if (isEmailTaken(error)) {
      return fail(res, 409, 'Data bentrok dengan data yang sudah ada', 'email sudah dipakai dokter lain');
    }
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