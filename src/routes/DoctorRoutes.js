const express = require('express');
const router = express.Router();
const DoctorControllers = require('../controllers/DoctorControllers');

// Mengambil semua data dokter
router.get('/', DoctorControllers.getAllDoctors);

// Mengambil data dokter berdasarkan id
router.get('/:id', DoctorControllers.getDoctorById);

// Membuat data dokter baru
router.post('/', DoctorControllers.createDoctor);

// Mengubah data dokter berdasarkan Nama
router.put('/:id', DoctorControllers.updateDoctor);

// Menghapus data dokter berdasarkan Nama
router.delete('/:id', DoctorControllers.deleteDoctor);

module.exports = router;