import express from 'express';
import { PatientController } from '../controllers/patient.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  bookAppointmentSchema,
  findDoctorSchema,
} from '../validators/appointment.validator.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

// All patient API routes require patient authentication
router.use(authenticate(ROLES.PATIENT));

router.get('/me', PatientController.getProfile);
router.post(
  '/book-appointment',
  validate(bookAppointmentSchema),
  PatientController.bookAppointment
);
router.post(
  '/find-doctors',
  validate(findDoctorSchema),
  PatientController.findDoctors
);

export default router;
