const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');
 
const DOCTOR_COLUMNS = 'id, name, email, phone, str_number';
 
/* =============== READ (all) =============== */
const findAllDoctors = async () => {
  return await dbAll(`SELECT ${DOCTOR_COLUMNS} FROM doctors ORDER BY id DESC`);
};
 
/* =============== READ (by id) =============== */
const findDoctorById = async (id) => {
  return await dbGet(`SELECT ${DOCTOR_COLUMNS} FROM doctors WHERE id = ?`, [id]);
};
 
/* =============== CREATE =============== */
// id dibuat otomatis oleh database (INTEGER PRIMARY KEY AUTOINCREMENT)
const createDoctor = async (body) => {
  const query = `
    INSERT INTO doctors (name, email, phone, str_number)
    VALUES (?, ?, ?, ?)
  `;
  const values = [
    body.name,
    body.email,
    body.phone ?? null,
    body.str_number
  ];
 
  const { lastID } = await dbRun(query, values);
  return await findDoctorById(lastID);
};
 
/* =============== UPDATE =============== */
const updateDoctor = async (id, body) => {
  const existing = await findDoctorById(id);
  if (!existing) return null;
 
  // undefined = tidak dikirim -> pakai nilai lama; null = sengaja dikosongkan
  const pick = (key) => (body[key] !== undefined ? body[key] : existing[key]);
 
  const query = `
    UPDATE doctors
    SET name = ?, email = ?, phone = ?, str_number = ?
    WHERE id = ?
  `;
  const values = [
    pick('name'),
    pick('email'),
    pick('phone'),
    pick('str_number'),
    id
  ];
 
  await dbRun(query, values);
  return await findDoctorById(id);
};
 
/* =============== DELETE =============== */
const deleteDoctor = async (id) => {
  const { changes } = await dbRun('DELETE FROM doctors WHERE id = ?', [id]);
  return changes > 0;
};
 
module.exports = {
  findAllDoctors,
  findDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor
};
