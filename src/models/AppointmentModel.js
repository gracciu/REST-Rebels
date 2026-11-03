const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

/* =============== READ (all) =============== */
const findAllAppointments = async () => {
  const query = `
    SELECT appointments.id, appointments.appointment_date, appointments.appointment_time, appointments.status,
           patients.name AS patientname, 
           doctors.name AS doctor_name, 
           doctors.specialization AS specialization
    FROM appointments
    LEFT JOIN patients ON appointments.patient_id = patients.id
    LEFT JOIN doctors ON appointments.doctor_id = doctors.id
    ORDER BY appointments.id DESC
  `;
  return await dbAll(query);
};


/* =============== READ (by Nama Pasien) =============== */
const findAppointmentById = async (patientname) => {
  const query = `
    SELECT appointments.id, appointments.appointment_date, appointments.appointment_time, appointments.status,
           patients.name AS patient_name, 
           doctors.name AS doctor_name, 
           doctors.specialization AS specialization
    FROM appointments
    LEFT JOIN patients ON appointments.patient_id = patients.id
    LEFT JOIN doctors ON appointments.doctor_id = doctors.id
    WHERE appointments.id = ?
  `;
  return await dbGet(query, [patientname]);
};

/* =============== CREATE jadwal temu =============== */
const createAppointment = async (body) => {
  const query = `
    INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status)
    VALUES (?, ?, ?, ?,?)
  `;
  const values = [
    body.patient_id,
    body.doctor_id,
    body.appointment_date,
    body.appointment_time,
    body.status ?? 'Pending'
  ];

  const { lastID } = await dbRun(query, values);
  return await findAppointmentById(lastID);
};

/* =============== UPDATE =============== */
const updateAppointmentStatus = async (id, status) => {
  const existing = await findAppointmentById(id);
  if (!existing) return null;

  const query = `
     UPDATE appointments
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  const values = [
    body.patient_id ?? existing.patient_id,         
    body.doctor_id ?? existing.doctor_id,           
    body.appointment_date ?? existing.appointment_date, 
    body.status ?? existing.status,
    id,  
  ];

  await dbRun(query, values);
  return await findAppointmentById(id);
};

/* =============== DELETE =============== */
const deleteAppointment = async (id) => {
  const { changes } = await dbRun('DELETE FROM Appointments WHERE id = ?', [id]);
  return changes > 0;
};

// jika klinik ingin memasukkan banyak jadwal janji temu sekaligus dalam satukli req
const bulkCreateAppointments = async (appointments) => {
  await dbRun('BEGIN TRANSACTION');

  try {
    const createdAppointments = [];

    for (const appointment of appointments) {
      const result = await dbRun(
        `INSERT INTO appointments
          (patient_id, doctor_id, appointment_date, status)
         VALUES (?, ?, ?, ?)`,
        [
          appointment.patient_id,
          appointment.doctor_id,
          appointment.appointment_date,
          appointment.status ?? 'Pending', // Jika status tidak diisi, otomatis 'Pending'
        ]
      );

      createdAppointments.push({
        id: result.lastID,
        ...appointment,
        status: appointment.status ?? 'Pending'
      });
    }

    await dbRun('COMMIT');

    return createdAppointments;
  } catch (error) {
    await dbRun('ROLLBACK');
    throw error;
  }
};

module.exports = {
   findAllAppointments,
  findAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  deleteAppointment,
  bulkCreateAppointments
};