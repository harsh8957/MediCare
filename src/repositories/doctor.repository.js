import { DoctorModel } from '../models/Doctor.js';

/**
 * Doctor Repository — isolates all Mongoose queries for doctors.
 */
export const DoctorRepository = {
  findByEmail: (email) =>
    DoctorModel.findOne({ email: email.toLowerCase() }),

  findById: (id) => DoctorModel.findById(id),

  findByIdWithPassword: (id) =>
    DoctorModel.findById(id).select('+password'),

  create: (data) => DoctorModel.create(data),

  findBySpecialization: (spec) =>
    DoctorModel.find({ specialization: spec.toLowerCase() }).select(
      'name _id specialization address'
    ),

  updateById: (id, update, options = { new: true }) =>
    DoctorModel.findByIdAndUpdate(id, update, options),

  saveRefreshToken: (id, token) =>
    DoctorModel.findByIdAndUpdate(id, { refreshToken: token }),

  clearRefreshToken: (id) =>
    DoctorModel.findByIdAndUpdate(id, { refreshToken: null }),

  addAppointment: (doctorId, appointment) =>
    DoctorModel.findByIdAndUpdate(
      doctorId,
      { $push: { appointments: appointment } },
      { new: true }
    ),

  markAppointmentComplete: (doctorId, appointmentId) =>
    DoctorModel.findOneAndUpdate(
      { _id: doctorId, 'appointments._id': appointmentId },
      { $set: { 'appointments.$.status': 'completed' } },
      { new: true }
    ),
};
