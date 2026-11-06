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
      'GET    /api/Appointments':      'Ambil semua Jadwal janji temu',
      'GET    /api/Patients':          'Ambil semua data pasien',
      'GET    /api/Doctor':           'Ambil semua data dokter',
     


      'GET    /api/Appointments/:id':      'Ambil detail janji temu by id',
      'GET    /api/Patients/:name':          'Ambil semua data pasien by id',
      'GET    /api/Doctor/:name':           'Ambil semua data dokter by id',
     

      'POST   /api/Appointments':      'Buat Jadwal janji temu baru',
      'POST   /api/Patients':          'Buat data pasien baru',
      'POST   /api/Doctor':           'Buat data dokter baru',
      

      'PUT   /api/Appointments/:id':   'Update Status janji temu',
      'PUT   /api/Patients/:name':       'Update data pasien baru',
      'PUT   /api/Doctor/:name':        'Update data dokter baru',
      

      'DELETE /api/Appointments/:id':  'Hapus data janji temu',
      'DELETE /api/patients/:name':      'Hapus semua data pasien',
      'DELETE /api/Doctor/:name':       'Hapus semua data dokter',
      
    },
  });
});

/* Routes */
app.use('/api/test', testRoutes)
app.use('/api/Appointments', AppointmentRoutes);
app.use('/api/Patients',PatientsRoutes);
app.use('/api/Doctor',DoctorRoutes);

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