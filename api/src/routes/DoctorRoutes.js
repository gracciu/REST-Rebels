const express = require('express');
const router = express.Router();
const DoctorControllers = require('../controllers/DoctorControllers');
 

router.put('/:id', DoctorControllers.updateDoctor);
router.delete('/:id', DoctorControllers.deleteDoctor);
router.get('/:id', DoctorControllers.getDoctorById);
router.get('/', DoctorControllers.getAllDoctors);
router.post('/', DoctorControllers.createDoctor);
 
module.exports = router;
 