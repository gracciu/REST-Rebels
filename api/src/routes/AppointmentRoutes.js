const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/AppointmentController');

router.get('/filter', appointmentController.getFilteredAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.post('/', appointmentController.createAppointment);
router.put('/:id', appointmentController.updateAppointment);
router.patch('/:id/status', appointmentController.updateAppointmentStatus);

module.exports = router;
