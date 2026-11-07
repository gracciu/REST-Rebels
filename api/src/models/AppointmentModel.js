const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');

/* =============== READ (all) =============== */
const findAllAppointments = async () => {
  const query = `
    SELECT appointments.id AS Queue,
           appointments.appointment_date,
           appointments.appointment_time,
           appointments.status,
           appointments.complaint,
           appointments.patients_id,
           appointments.doctors_id,
           patients.name AS patientname, 
           doctors.name AS doctorname 
    FROM appointments
    LEFT JOIN patients ON appointments.patients_id = patients.id
    LEFT JOIN doctors ON appointments.doctors_id = doctors.id
    ORDER BY appointments.id DESC
  `;
  return await dbAll(query);
};

/* =============== READ (ById) =============== */

const findAppointmentById = async (id) => {
  const query = `
    SELECT appointments.id AS Queue,
           appointments.appointment_date,
           appointments.appointment_time,
           appointments.status,
           appointments.complaint,
           appointments.patients_id,
           appointments.doctors_id,
           patients.name AS patientname, 
           doctors.name AS doctorname 
    FROM appointments
    LEFT JOIN patients ON appointments.patients_id = patients.id
    LEFT JOIN doctors ON appointments.doctors_id = doctors.id
    WHERE appointments.id = ?
  `;
  return await dbGet(query, [id]);
};


/* =============== READ (with filter) =============== */
const findAppointmentsWithFilters = async (filters) => {
  const {date,status, doctor_id,search} = filters ;
  
  let query = `
    SELECT appointments.id AS Queue,
           appointments.appointment_date,
           appointments.appointment_time,
           appointments.status,
           appointments.complaint,
           appointments.patients_id,
           appointments.doctors_id,
           patients.name AS patientname, 
           doctors.name AS doctorname  
    FROM appointments
    LEFT JOIN patients ON appointments.patients_id = patients.id
    LEFT JOIN doctors ON appointments.doctors_id = doctors.id
    WHERE 1=1
  `;
  const values=[];

  // filter berdasarkan tanggal
  if(date) {
    query += ` AND appointments.appointment_date = ?` ;
    values.push(date);
  }


  // 2. Filter Status
  if (status && status !== 'Semua status') {
    query += ` AND appointments.status = ?`;
    values.push(status);
  }

  // 3. Filter Dokter
  if (doctor_id && doctor_id !== 'Semua dokter') {
    query += ` AND appointments.doctors_id = ?`;
    values.push(doctor_id);
  }

  // 4. Filter Pencarian Teks (Nama Pasien / Nomor HP)
  if (search) {
    query += ` AND (patients.name LIKE ? OR patients.phone LIKE ?)`;
    values.push(`%${search}%`, `%${search}%`);
  }

  query += ` ORDER BY appointments.id DESC`;

  return await dbAll(query,values);
};


/* =============== CREATE jadwal temu =============== */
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
    body.status ?? "Menunggu Konfirmasi"
  ];

  const { lastID } = await dbRun(query, values);
  return await findAppointmentById(lastID);
};

/* =============== UPDATE =============== */
const updateAppointmentStatus = async (Queue, status) => {
  const existing = await findAppointmentById(Queue);
  if (!existing) return null;

  const query = `
     UPDATE appointments
    SET status = ?
    WHERE id = ?
  `;
 const values = [
    status ?? existing.status,
    Queue,  
  ];


  await dbRun(query, values);
  return await findAppointmentById(Queue);
};

/* =============== DELETE =============== */
const deleteAppointment = async (Queue) => {
  const { changes } = await dbRun('DELETE FROM appointments WHERE id = ?', [Queue]);
  return changes > 0;
};


module.exports = {
  findAppointmentById,
  findAllAppointments,
  findAppointmentsWithFilters,
  createAppointment,
  updateAppointmentStatus,
  deleteAppointment,
};