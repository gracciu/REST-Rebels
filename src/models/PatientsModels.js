const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

/* =============== READ (all) =============== */
const findAllPatients = async () => {
  const query = `SELECT * FROM patients ORDER BY id DESC`;
  return await dbAll(query);
};

/* =============== READ (by id ) =============== */
const findPatientsByid = async (id) => {
  const query = `SELECT * FROM patients WHERE id = ?`;
  return await dbGet(query, [id]);
};

/* =============== READ (by name) =============== */
const findPatientsByname = async (name) => {
  const query = `SELECT * FROM patients WHERE name = ?`;
  return await dbGet(query, [name]);
};

/* =============== CREATE =============== */
const createPatient = async (body) => {
  const query = `
    INSERT INTO patients (name, phone, birth_date, gender, address)
    VALUES ( ?, ?, ?, ?, ?)
  `;
  const values = [
    body.name,
    body.phone,
    body.birth_date ?? null,
    body.gender, // 'L' atau 'P'
    body.address ?? null
  ];

  await dbRun(query, values);
  return await findPatientsByname(body.name);
};

/* =============== UPDATE =============== */
const updatePatient = async (id, body) => {
  const existing = await findPatientsByid(id);
  if (!existing) return null;

  const query = `
    UPDATE patients
    SET name = ?, phone = ?, birth_date = ?, gender = ?, address = ?
    WHERE id = ?
  `;
  const values = [
    body.name ?? existing.name,
    body.phone ?? existing.phone,
    body.birth_date ?? existing.birth_date,
    body.gender ?? existing.gender,
    body.address ?? existing.address,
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