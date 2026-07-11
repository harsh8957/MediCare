import { PatientRepository } from '../repositories/patient.repository.js';
import { DoctorRepository } from '../repositories/doctor.repository.js';
import { AppError } from '../errors/AppError.js';

/**
 * Appointment Service — all appointment scheduling business logic.
 *
 * WHY: Original bugs fixed:
 * 1. `const formattedDate` was being re-assigned (const can't be re-assigned → crash)
 * 2. `lastAppointment.time` was a locale string, not a Date object — arithmetic returned NaN
 * 3. Appointment time scheduling used `new Date().setHours()` which always resets to TODAY,
 *    ignoring multi-day booking continuity
 *
 * New approach:
 * - Find the actual last upcoming appointment's date from DB
 * - Add 30 mins to that (or start at 10:00 today if no upcoming appointments)
 * - Store dates as proper Date objects for reliable comparison
 */
export const AppointmentService = {
  /**
   * Book an appointment with a specific doctor.
   * @param {string} patientId
   * @param {object} patient - Patient document
   * @param {string} doctorId
   */
  async bookAppointment(patientId, patient, doctorId) {
    const doctor = await DoctorRepository.findById(doctorId);
    if (!doctor) {
      throw new AppError('Doctor not found', 404);
    }

    // Find the last upcoming appointment for this doctor
    const upcomingAppointments = doctor.appointments
      .filter((a) => a.status === 'upcoming')
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    let appointmentDate;

    if (upcomingAppointments.length === 0) {
      // No upcoming appointments — start from 10:00 today
      appointmentDate = new Date();
      appointmentDate.setHours(10, 0, 0, 0);

      // If it's already past 10am, schedule for 10am tomorrow
      const now = new Date();
      if (now.getHours() >= 10) {
        appointmentDate.setDate(appointmentDate.getDate() + 1);
        appointmentDate.setHours(10, 0, 0, 0);
      }
    } else {
      // Add 30 minutes to the last appointment's date
      const lastDate = new Date(upcomingAppointments[0].date);
      appointmentDate = new Date(lastDate.getTime() + 30 * 60 * 1000);
    }

    // If time falls after 6 PM, roll over to next day 10 AM
    if (appointmentDate.getHours() >= 18) {
      appointmentDate.setDate(appointmentDate.getDate() + 1);
      appointmentDate.setHours(10, 0, 0, 0);
    }

    // Generate a random room name
    const roomName = Math.random().toString(36).substring(2, 9);

    const doctorAppointmentEntry = {
      withName: patient.name,
      withId: patientId,
      date: appointmentDate,
      roomName,
    };

    const patientAppointmentEntry = {
      withName: doctor.name,
      withId: doctorId,
      date: appointmentDate,
      roomName,
    };

    // Use Promise.all for atomic-ish parallel updates
    await Promise.all([
      DoctorRepository.addAppointment(doctorId, doctorAppointmentEntry),
      PatientRepository.addAppointment(patientId, patientAppointmentEntry),
    ]);

    return {
      doctor: doctor.name,
      date: appointmentDate,
      roomName,
    };
  },

  /**
   * Get all appointments for a patient, syncing past ones.
   * @param {string} patientId
   */
  async getPatientAppointments(patientId) {
    const patient = await PatientRepository.findById(patientId);
    if (!patient) throw new AppError('Patient not found', 404);

    const now = new Date();
    const upcoming = patient.appointments.filter(
      (a) => a.status === 'upcoming' && new Date(a.date) > now
    );
    const past = patient.appointments.filter(
      (a) => a.status === 'completed' || new Date(a.date) <= now
    );

    return { upcoming, past };
  },

  /**
   * Get all appointments for a doctor.
   * @param {string} doctorId
   */
  async getDoctorAppointments(doctorId) {
    const doctor = await DoctorRepository.findById(doctorId);
    if (!doctor) throw new AppError('Doctor not found', 404);

    const now = new Date();
    const upcoming = doctor.appointments.filter(
      (a) => a.status === 'upcoming' && new Date(a.date) > now
    );
    const past = doctor.appointments.filter(
      (a) => a.status === 'completed' || new Date(a.date) <= now
    );

    return { upcoming, past };
  },

  /**
   * Find doctors by specialization.
   * @param {string} specialization
   */
  async findDoctors(specialization) {
    const doctors = await DoctorRepository.findBySpecialization(specialization);
    return doctors;
  },
};
