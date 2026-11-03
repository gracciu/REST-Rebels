const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

/* =============== READ (all) =============== */
const findAllPatients = async () => {
  const query = `SELECT * FROM patients ORDER BY name DESC`;
  return await dbAll(query);
};

/* =============== READ (by name) =============== */
const findPatientsByname = async (name) => {
  const query = `SELECT * FROM patients WHERE name = ?`;
  return await dbGet(query, [name]);
};

/* =============== CREATE =============== */
const createPatient = async (body) => {
  const query = `
    INSERT INTO patients (name, phone, email, birth_date, gender, address)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const values = [
    body.name,
    body.phone,
    body.email ?? null,
    body.birth_date ?? null,
    body.gender, // 'L' atau 'P'
    body.address ?? null
  ];

  const { lastID } = await dbRun(query, values);
  return await findPatientByname(lastID);
};

/* =============== UPDATE =============== */
const updatePatient = async (name, body) => {
  const existing = await findPatientByname(name);
  if (!existing) return null;

  const query = `
    UPDATE patients
    SET name = ?, phone = ?, email = ?, birth_date = ?, gender = ?, address = ?
    WHERE id = ?
  `;
  const values = [
    body.name ?? existing.name,
    body.phone ?? existing.phone,
    body.email ?? existing.email,
    body.birth_date ?? existing.birth_date,
    body.gender ?? existing.gender,
    body.address ?? existing.address,
    existing.id
    
  ];

  await dbRun(query, values);
  return await findPatientByname(name);
};

/* =============== DELETE =============== */
const deletePatient = async (name) => {
  const { changes } = await dbRun('DELETE FROM patients WHERE name = ?', [name]);
  return changes > 0;
};

module.exports = {
  findAllPatients,
  findPatientByname,
  createPatient,
  updatePatient,
  deletePatient
};