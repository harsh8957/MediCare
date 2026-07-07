import { AuthService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Auth Controller — handles HTTP layer only.
 * All business logic lives in AuthService.
 */
export const AuthController = {
  /**
   * POST /api/auth/patient/register
   */
  registerPatient: asyncHandler(async (req, res) => {
    const patient = await AuthService.registerPatient(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Patient account created successfully. Please log in.',
      data: { id: patient._id, name: patient.name, email: patient.email },
    });
  }),

  /**
   * POST /api/auth/doctor/register
   */
  registerDoctor: asyncHandler(async (req, res) => {
    const doctor = await AuthService.registerDoctor(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Doctor account created successfully. Please log in.',
      data: { id: doctor._id, name: doctor.name, email: doctor.email },
    });
  }),

  /**
   * POST /api/auth/patient/login
   */
  loginPatient: asyncHandler(async (req, res) => {
    const { accessToken, refreshToken, user } = await AuthService.loginPatient(req.body);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Login successful',
      data: { accessToken, refreshToken, user },
    });
  }),

  /**
   * POST /api/auth/doctor/login
   */
  loginDoctor: asyncHandler(async (req, res) => {
    const { accessToken, refreshToken, user } = await AuthService.loginDoctor(req.body);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Login successful',
      data: { accessToken, refreshToken, user },
    });
  }),

  /**
   * POST /api/auth/logout
   * Requires authentication — user and role are on req from middleware
   */
  logout: asyncHandler(async (req, res) => {
    await AuthService.logout(req.user._id.toString(), req.userRole);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logged out successfully',
    });
  }),

  /**
   * POST /api/auth/refresh
   */
  refresh: asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    const tokens = await AuthService.refreshTokens(refreshToken);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Tokens refreshed',
      data: tokens,
    });
  }),
};
