const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

const BASE_SELECT = `
  SELECT appointments.id AS id,
         appointments.id AS Queue,
         appointments.id AS queue_number,
         appointments.appointment_date,
         appointments.appointment_time,
         appointments.status,
         appointments.complaint,
         appointments.patients_id,
         appointments.doctors_id,
         patients.name AS patient_name,
         patients.name AS patientname,
         doctors.name AS doctor_name,
         doctors.name AS doctorname
  FROM appointments
  LEFT JOIN patients ON appointments.patients_id = patients.id
  LEFT JOIN doctors ON appointments.doctors_id = doctors.id
`;

/* =============== READ (all) =============== */
const findAllAppointments = async () => {
  return await dbAll(`${BASE_SELECT} ORDER BY appointments.id DESC`);
};

/* =============== READ (ById) =============== */
const findAppointmentById = async (id) => {
  return await dbGet(`${BASE_SELECT} WHERE appointments.id = ?`, [id]);
};

/* =============== READ (with filter) =============== */
const findAppointmentsWithFilters = async (filters) => {
  const { date, status, doctor_id, search } = filters;

  let query = `${BASE_SELECT} WHERE 1=1`;
  const values = [];

  if (date) {
    query += ` AND appointments.appointment_date = ?`;
    values.push(date);
  }

  if (status && status.toLowerCase() !== 'semua status' && status.toLowerCase() !== 'all') {
    query += ` AND appointments.status = ?`;
    values.push(status.trim().toLowerCase());
  }

  if (doctor_id && String(doctor_id).toLowerCase() !== 'semua dokter') {
    query += ` AND appointments.doctors_id = ?`;
    values.push(doctor_id);
  }

  if (search) {
    query += ` AND (patients.name LIKE ? OR patients.phone LIKE ?)`;
    values.push(`%${search}%`, `%${search}%`);
  }

  query += ` ORDER BY appointments.id DESC`;

  return await dbAll(query, values);
};

/* =============== CREATE =============== */
const createAppointment = async (body) => {
  const query = `
    INSERT INTO appointments (patients_id, doctors_id, appointment_date, appointment_time, complaint, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const values = [
    body.patients_id,
    body.doctors_id,
    body.appointment_date,
    body.appointment_time,
    body.complaint ?? null,
    body.status ? body.status.trim().toLowerCase() : 'waiting',
  ];

  const { lastID } = await dbRun(query, values);
  return await findAppointmentById(lastID);
};

/* =============== UPDATE FULL (PUT /appointments/:id) =============== */
const updateAppointment = async (id, body) => {
  const existing = await findAppointmentById(id);
  if (!existing) return null;

  const query = `
    UPDATE appointments
    SET patients_id = ?,
        doctors_id = ?,
        appointment_date = ?,
        appointment_time = ?,
        complaint = ?,
        status = ?
    WHERE id = ?
  `;
  const values = [
    body.patients_id ?? existing.patients_id,
    body.doctors_id ?? existing.doctors_id,
    body.appointment_date ?? existing.appointment_date,
    body.appointment_time ?? existing.appointment_time,
    body.complaint ?? existing.complaint,
    body.status ? body.status.trim().toLowerCase() : existing.status,
    id,
  ];

  await dbRun(query, values);
  return await findAppointmentById(id);
};

/* =============== UPDATE STATUS (PATCH /appointments/:id/status) =============== */
const updateAppointmentStatus = async (id, status) => {
  const existing = await findAppointmentById(id);
  if (!existing) return null;

  const query = `
    UPDATE appointments
    SET status = ?
    WHERE id = ?
  `;
  const values = [
    status ? status.trim().toLowerCase() : existing.status,
    id,
  ];

  await dbRun(query, values);
  return await findAppointmentById(id);
};

/* =============== DELETE =============== */
const deleteAppointment = async (id) => {
  const { changes } = await dbRun('DELETE FROM appointments WHERE id = ?', [id]);
  return changes > 0;
};

/* =============== DASHBOARD SUMMARY (GET /dashboard/summary) =============== */
const getDashboardSummary = async (todayDate) => {
  const patientsCount = await dbGet('SELECT COUNT(*) AS total FROM patients');
  const doctorsCount = await dbGet('SELECT COUNT(*) AS total FROM doctors');
  const appointmentsCount = await dbGet('SELECT COUNT(*) AS total FROM appointments');

  const todayRows = await dbAll(`
    SELECT status, COUNT(*) AS count 
    FROM appointments 
    WHERE appointment_date = ? 
    GROUP BY status
  `, [todayDate]);

  const todayQueue = {
    total: 0,
    waiting: 0,
    called: 0,
    done: 0,
    cancelled: 0,
  };

  for (const row of todayRows) {
    const cnt = Number(row.count) || 0;
    todayQueue.total += cnt;

    if (row.status in todayQueue && row.status !== 'total') {
      todayQueue[row.status] += cnt;
    }
  }

  return {
    total_patients: patientsCount?.total || 0,
    total_doctors: doctorsCount?.total || 0,
    active_doctors: doctorsCount?.total || 0,
    total_appointments: appointmentsCount?.total || 0,
    today_queue: todayQueue,
  };
};

module.exports = {
  findAppointmentById,
  findAllAppointments,
  findAppointmentsWithFilters,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
  deleteAppointment,
  getDashboardSummary,
};
