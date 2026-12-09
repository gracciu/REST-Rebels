const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

/* =============== READ (all) =============== */
const findAllPatients = async () => {
  return await dbAll('SELECT * FROM patients ORDER BY id DESC');
};

/* =============== READ (by id) =============== */
const findPatientsByid = async (id) => {
  return await dbGet('SELECT * FROM patients WHERE id = ?', [id]);
};

/* =============== READ (by name, pencarian parsial) =============== */
const findPatientsByname = async (name) => {
  return await dbAll(
    'SELECT * FROM patients WHERE name LIKE ? ORDER BY name ASC',
    [`%${name}%`]
  );
};

/* =============== CREATE =============== */
const createPatient = async (body) => {
  const query = `
    INSERT INTO patients (name, phone, birth_date, gender, address)
    VALUES (?, ?, ?, ?, ?)
  `;
  const values = [
    body.name,
    body.phone,
    body.birth_date ?? null,
    body.gender, // 'L' atau 'P'
    body.address ?? null
  ];

  // Ambil data lewat id baru, bukan lewat name (name bisa kembar)
  const { lastID } = await dbRun(query, values);
  return await findPatientsByid(lastID);
};

/* =============== UPDATE (PUT = ganti penuh) =============== */
const updatePatient = async (id, body) => {
  const existing = await findPatientsByid(id);
  if (!existing) return null;

  const query = `
    UPDATE patients
    SET name = ?, phone = ?, birth_date = ?, gender = ?, address = ?
    WHERE id = ?
  `;
  const values = [
    body.name,
    body.phone,
    body.birth_date ?? null,
    body.gender,
    body.address ?? null,
    id
  ];

  await dbRun(query, values);
  return await findPatientsByid(id);
};

/* =============== DELETE =============== */
const deletePatient = async (id) => {
  const { changes } = await dbRun('DELETE FROM patients WHERE id = ?', [id]);
  return changes > 0;
};

module.exports = {
  findAllPatients,
  findPatientsByid,
  findPatientsByname,
  createPatient,
  updatePatient,
  deletePatient
};