const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

/* =============== READ (all) =============== */
const findAllDoctors = async () =>{
    const query = `
    SELECT id, name, email, phone,str_number
    FROM doctors 
    ORDER BY id DESC
  `;
  return await dbAll(query);
};

/* =============== READ (by id) =============== */
// UBAH/TAMBAH: Fungsi pencarian utama sekarang menggunakan ID
const findDoctorById = async (id) => {
  const query = `
    SELECT id, name, email, phone, str_number
    FROM doctors 
    WHERE id = ?
  `;
  return await dbGet(query, [id]);
};

/* ======== CREATE Akun Baru =============== */
const createDoctor = async (body) => {
  const query = `
    INSERT INTO doctors (id,name, email, phone, str_number)
    VALUES (?, ?, ?, ?, ?)
  `;

  const values = [
    body.id,
    body.name,
    body.email,
    body.phone ?? null,
    body.str_number
  ];

  await dbRun(query, values);
  return await findDoctorById(body.id);
};

/* ======== UPDATE Data Dokter =============== */
const updateDoctor = async (id, body) => {
  const existing = await findDoctorById(id);
  if (!existing) return null;

  const query = `
    UPDATE doctors
    SET name = ?, email = ?, phone = ?, str_number = ?, 
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  const values =
   [
    body.name ?? existing.name, 
    body.email ?? existing.email,
    body.phone ?? existing.phone,
    body.str_number !== undefined ? body.str_number : existing.str_number,
    id 
  ]
  await dbRun(query, values);
  return await findDoctorById(id);
};

/* =============== DELETE =============== */
const deleteDoctor = async (id) => {
  const { changes } = await dbRun('DELETE FROM doctors WHERE name = ?', [id]);
  return changes > 0;
};

module.exports = {
  findAllDoctors,
  findDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor
};