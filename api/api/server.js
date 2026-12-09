require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./src/config/database');
const testRoutes =  require('./src/routes/test')
const AppointmentRoutes = require('./src/routes/AppointmentRoutes');
const PatientsRoutes = require('./src/routes/PatientsRoutes');
const DoctorRoutes = require('./src/routes/DoctorRoutes');



const app = express();
const PORT = process.env.PORT || 3000;

/* Middleware agar server bisa membaca data format JSON dari client */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* Root route / EndPoint  */
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Clinic appointment API is running',
    endpoints: {
      'GET    /api/appointments':          'Ambil semua jadwal janji temu',
      'GET    /api/appointments/filter':   'Ambil janji temu dengan filter ?date=&status=&doctor_id=&search=',
      'GET    /api/appointments/:id':      'Ambil janji temu berdasarkan id',
      'GET    /api/patients':              'Ambil semua data pasien',
      'GET    /api/patients/:id':          'Ambil data pasien by id',
      'GET    /api/patients/name/:name':   'Cari pasien berdasarkan nama',
      'GET    /api/doctors':               'Ambil semua data dokter',
      'GET    /api/doctors/:id':           'Ambil data dokter by id',

      'POST   /api/appointments':          'Buat jadwal janji temu baru',
      'POST   /api/patients':              'Buat data pasien baru',
      'POST   /api/doctors':               'Buat data dokter baru',

      'PUT    /api/appointments/:id':      'Update status janji temu',
      'PUT    /api/patients/:id':          'Update data pasien',
      'PUT    /api/doctors/:id':           'Update data dokter',

      'DELETE /api/appointments/:id':      'Hapus data janji temu',
      'DELETE /api/patients/:id':          'Hapus data pasien',
      'DELETE /api/doctors/:id':           'Hapus data dokter',
    },
  });
});

app.use('/api/test', testRoutes);
app.use('/api/appointments', AppointmentRoutes); 
app.use('/api/patients', PatientsRoutes);       
app.use('/api/doctors', DoctorRoutes);             

/* 404 */
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' });
});

/* Start */
const startServer = async () => {
  try {
    console.log("Menghubungkan ke database...");
    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server berjalan di: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Gagal menyalakan server karena error:");
    console.error(error);
  }
};
startServer();