const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

/* =============== READ (all) =============== */
const findAllDoctors = async () =>{
    const query = `
    SELECT id, name, specialization, phone,
           CASE 
             WHEN is_active = 1 THEN 'Aktif'
             ELSE 'Tidak Aktif'
           END AS status
    FROM doctors 
    ORDER BY id DESC
  `;
  return await dbAll(query);
};

/* =============== READ (by name) =============== */
const findDoctorByname = async (name) => 
{const query = `SELECT id, name, specialization, phone,
           CASE 
             WHEN is_active = 1 THEN 'Aktif'
             ELSE 'Tidak Aktif'
           END AS status
    FROM doctors 
    WHERE id = ?
  `;
  return await dbGet(query, [name]);
};

/* =============== CREATE =============== */
const createDoctor = async (body) => {
  const query = `
    INSERT INTO doctors (name, specialization, phone, is_active)
    VALUES (?, ?, ?, ?)
  `;

  const statusValue = body.status === "Tidak Aktif" ? 0 : 1;
  const values = [
    body.name,
    body.specialization,
    body.phone ?? null,
    statusValue
  ];

  const { lastID } = await dbRun(query, values);
  return await findDoctorById(lastID);
};

/* =============== UPDATE =============== */
const updateDoctor = async (name, body) => {
  const existing = await findDoctorByname(name);
  if (!existing) return null;

  const query = `
    UPDATE doctors
    SET name = ?, specialization = ?, phone = ?, is_active = ?
    WHERE id = ?
  `;
   let statusValue = existing.status === 'Aktif' ? 1 : 0;
  if (body.status !== undefined) {
    statusValue = body.status === 'Aktif' ? 1 : 0;
  }
  const values = [
    body.name ?? existing.name,
    body.specialization ?? existing.specialization,
    body.phone ?? existing.phone,
    statusValue,
    id
  ];

  await dbRun(query, values);
  return await findDoctorByname(name);
};

/* =============== DELETE =============== */
const deleteDoctor = async (name) => {
  const { changes } = await dbRun('DELETE FROM doctors WHERE name = ?', [name]);
  return changes > 0;
};

module.exports = {
  findAllDoctors,
  findDoctorByname,
  createDoctor,
  updateDoctor,
  deleteDoctor
};