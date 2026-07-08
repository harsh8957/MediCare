import { TokenService } from '../services/token.service.js';
import { PatientRepository } from '../repositories/patient.repository.js';
import { DoctorRepository } from '../repositories/doctor.repository.js';
import { ROLES } from '../constants/roles.js';
import { sendError } from '../utils/apiResponse.js';

/**
 * Unified authentication middleware factory.
 *
 * WHY: The original had two separate auth functions (checkpatientAuth,
 * checkdoctorAuth) both with bugs:
 * - checkdoctorAuth had `if (!token)` AFTER the async block, which could
 *   respond after `next()` was already called — causing "headers already sent" errors.
 * - Both functions duplicated identical JWT verification logic.
 *
 * This factory creates a single clean authenticate(role) middleware with:
 * - Consistent error handling
 * - No possibility of responding twice
 * - Proper 401 with WWW-Authenticate header
 *
 * @param {string} role - 'patient' or 'doctor'
 * @returns Express middleware
 */
export const authenticate = (roleOrRoles) => async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, {
        statusCode: 401,
        message: 'Authentication required. Please provide a Bearer token.',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify token — throws AppError on invalid/expired
    const { userId, role: tokenRole } = TokenService.verifyAccessToken(token);

    // Validate role
    const allowedRoles = Array.isArray(roleOrRoles) ? roleOrRoles : [roleOrRoles];
    if (roleOrRoles && roleOrRoles !== 'any' && !allowedRoles.includes(tokenRole)) {
      return sendError(res, { statusCode: 403, message: 'Forbidden' });
    }

    // Load user from DB to ensure they still exist and are active
    const repo = tokenRole === ROLES.PATIENT ? PatientRepository : DoctorRepository;
    const user = await repo.findById(userId);

    if (!user || !user.isActive) {
      return sendError(res, {
        statusCode: 401,
        message: 'User account not found or has been deactivated.',
      });
    }

    // Attach user and role to request for downstream handlers
    req.user = user;
    req.userRole = tokenRole;
    next();
  } catch (error) {
    return sendError(res, {
      statusCode: error.statusCode || 401,
      message: error.message || 'Authentication failed',
    });
  }
};
