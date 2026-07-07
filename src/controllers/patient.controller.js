import { AppointmentService } from '../services/appointment.service.js';
import { PatientRepository } from '../repositories/patient.repository.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Patient Controller — handles patient-specific API endpoints.
 */
export const PatientController = {
  /**
   * GET /api/patient/me
   * Returns the logged-in patient's profile and appointments.
   */
  getProfile: asyncHandler(async (req, res) => {
    const { upcoming, past } = await AppointmentService.getPatientAppointments(
      req.user._id.toString()
    );
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Patient profile fetched',
      data: {
        user: req.user,
        appointments: { upcoming, past },
      },
    });
  }),

  /**
   * POST /api/patient/book-appointment
   * Books an appointment with the specified doctor.
   */
  bookAppointment: asyncHandler(async (req, res) => {
    const { doctorId } = req.body;
    const result = await AppointmentService.bookAppointment(
      req.user._id.toString(),
      req.user,
      doctorId
    );
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Appointment booked successfully',
      data: result,
    });
  }),

  /**
   * POST /api/patient/find-doctors
   * Finds doctors by specialization.
   */
  findDoctors: asyncHandler(async (req, res) => {
    const { spec } = req.body;
    const doctors = await AppointmentService.findDoctors(spec);
    return sendSuccess(res, {
      statusCode: 200,
      message: `Found ${doctors.length} doctor(s) for specialization: ${spec}`,
      data: doctors,
    });
  }),
};
