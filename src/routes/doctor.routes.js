import express from 'express';
import { DoctorController } from '../controllers/doctor.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

// All doctor API routes require doctor authentication
router.use(authenticate(ROLES.DOCTOR));

router.get('/me', DoctorController.getProfile);

export default router;
