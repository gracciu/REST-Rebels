const express = require('express');
const router = express.Router();
const PatientsControllers = require('../controllers/PatientsControllers');

router.get('/', PatientsControllers.getAllPatients);
router.post('/', PatientsControllers.createPatient);


router.get('/name/:name', PatientsControllers.getPatientByname);

router.get('/:id', PatientsControllers.getPatientByid);
router.put('/:id', PatientsControllers.updatePatient);
router.delete('/:id', PatientsControllers.deletePatient);

module.exports = router;