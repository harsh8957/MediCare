import express from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  patientSignupSchema,
  doctorSignupSchema,
  loginSchema,
  refreshTokenSchema,
} from '../validators/auth.validator.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiter.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

// Patient auth
router.post(
  '/patient/register',
  registerLimiter,
  validate(patientSignupSchema),
  AuthController.registerPatient
);

router.post(
  '/patient/login',
  loginLimiter,
  validate(loginSchema),
  AuthController.loginPatient
);

// Doctor auth
router.post(
  '/doctor/register',
  registerLimiter,
  validate(doctorSignupSchema),
  AuthController.registerDoctor
);

router.post(
  '/doctor/login',
  loginLimiter,
  validate(loginSchema),
  AuthController.loginDoctor
);

// Shared
router.post(
  '/logout',
  // Try patient auth first, then doctor — for logout we accept either role
  (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(200).json({ success: true, message: 'Already logged out' });
    }
    next();
  },
  authenticate('any'),
  AuthController.logout
);

router.post('/refresh', validate(refreshTokenSchema), AuthController.refresh);

export default router;
