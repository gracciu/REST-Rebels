const express = require('express');
const router = express.Router();
const PatientsControllers = require('../controllers/PatientsControllers');

// Mengambil semua data pasien
router.get('/', PatientsControllers.getAllPatients);

// Mengambil data pasien berdasarkan Nama
router.get('/:name', PatientsControllers.getPatientByname);

// Membuat data pasien baru
router.post('/', PatientsControllers.createPatient);

// Mengubah data pasien berdasarkan Name
router.put('/:name', PatientsControllers.updatePatient);

// Menghapus data pasien berdasarkan Name
router.delete('/:name', PatientsControllers.deletePatient);

module.exports = router;