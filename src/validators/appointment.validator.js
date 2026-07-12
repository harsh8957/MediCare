import { z } from 'zod';

/**
 * Appointment validators using Zod.
 */

export const bookAppointmentSchema = z.object({
  body: z.object({
    doctorId: z
      .string({ required_error: 'Doctor ID is required' })
      .regex(/^[a-fA-F0-9]{24}$/, 'Invalid doctor ID format'),
  }),
});

export const findDoctorSchema = z.object({
  body: z.object({
    spec: z
      .string({ required_error: 'Specialization is required' })
      .trim()
      .min(1, 'Specialization cannot be empty'),
  }),
});
