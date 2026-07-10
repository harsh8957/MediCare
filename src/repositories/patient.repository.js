import { PatientModel } from '../models/Patient.js';

/**
 * Patient Repository — isolates all Mongoose queries for patients.
 *
 * WHY: The original code had raw DB calls inside controllers. Repositories
 * make business logic testable (can mock the DB layer) and keep queries DRY.
 */
export const PatientRepository = {
  findByEmail: (email) =>
    PatientModel.findOne({ email: email.toLowerCase() }),

  findById: (id) => PatientModel.findById(id),

  findByIdWithPassword: (id) =>
    PatientModel.findById(id).select('+password'),

  create: (data) => PatientModel.create(data),

  updateById: (id, update, options = { new: true }) =>
    PatientModel.findByIdAndUpdate(id, update, options),

  saveRefreshToken: (id, token) =>
    PatientModel.findByIdAndUpdate(id, { refreshToken: token }),

  clearRefreshToken: (id) =>
    PatientModel.findByIdAndUpdate(id, { refreshToken: null }),

  addAppointment: (patientId, appointment) =>
    PatientModel.findByIdAndUpdate(
      patientId,
      { $push: { appointments: appointment } },
      { new: true }
    ),

  markAppointmentComplete: (patientId, appointmentId) =>
    PatientModel.findOneAndUpdate(
      { _id: patientId, 'appointments._id': appointmentId },
      { $set: { 'appointments.$.status': 'completed' } },
      { new: true }
    ),
};
