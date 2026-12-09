require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./src/config/database');

const AppointmentRoutes = require('./src/routes/AppointmentRoutes');
const PatientsRoutes = require('./src/routes/PatientsRoutes');
const DoctorRoutes = require('./src/routes/DoctorRoutes');
const appointmentController = require('./src/controllers/AppointmentController');

const app = express();
const PORT = process.env.PORT || 3000;

/* Middleware */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* Health Check */
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Clinic Appointment API v2 is running' });
});

/* API Routes */
app.get('/api/dashboard/summary', appointmentController.getDashboardSummary);
app.use('/api/appointments', AppointmentRoutes);
app.use('/api/patients', PatientsRoutes);
app.use('/api/doctors', DoctorRoutes);

/* Handler 404 */
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' });
});

/* Start Server */
const startServer = async () => {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`Server berjalan di: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal menyalakan server:', error.message);
    process.exit(1);
  }
};

startServer();
