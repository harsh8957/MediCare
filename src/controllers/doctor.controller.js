import { AppointmentService } from '../services/appointment.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Doctor Controller — handles doctor-specific API endpoints.
 */
export const DoctorController = {
  /**
   * GET /api/doctor/me
   * Returns the logged-in doctor's profile and appointments.
   */
  getProfile: asyncHandler(async (req, res) => {
    const { upcoming, past } = await AppointmentService.getDoctorAppointments(
      req.user._id.toString()
    );
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Doctor profile fetched',
      data: {
        user: req.user,
        appointments: { upcoming, past },
      },
    });
  }),
};
