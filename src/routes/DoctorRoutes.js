const express = require('express');
const router = express.Router();
const DoctorControllers = require('../controllers/DoctorControllers');

// Mengambil semua data dokter
router.get('/', DoctorControllers.getAllDoctors);

// Mengambil data dokter berdasarkan Name
router.get('/:name', DoctorControllers.getDoctorById);

// Membuat data dokter baru
router.post('/', DoctorControllers.createDoctor);

// Mengubah data dokter berdasarkan Nama
router.put('/:name', DoctorControllers.updateDoctor);

// Menghapus data dokter berdasarkan Nama
router.delete('/:name', DoctorControllers.deleteDoctor);

module.exports = router;