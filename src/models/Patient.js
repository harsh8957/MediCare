import mongoose from 'mongoose';

/**
 * Appointment sub-document schema.
 *
 * WHY improvements:
 * - Added timestamps so we know when appointments were booked
 * - Added `status` field for cancellation support (soft delete)
 * - `date` stored as Date type (not string) for proper sorting/comparison
 * - `roomName` lowercased for consistency (was `RoomName`)
 */
const appointmentSchema = new mongoose.Schema(
  {
    withName: { type: String, required: true, trim: true },
    withId: { type: mongoose.Schema.Types.ObjectId, required: true },
    date: { type: Date, required: true },
    roomName: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
    },
  },
  { _id: true, timestamps: true }
);

/**
 * Patient schema.
 *
 * WHY improvements:
 * - `email` now has `unique: true` and an index — prevents duplicate registrations
 * - `timestamps: true` adds `createdAt` / `updatedAt` automatically
 * - Removed `trim: true` from `age` (Number field — trim is meaningless)
 * - `isActive` for soft delete instead of hard deletion
 * - Removed unbounded `pastAppointment` array — old appointments just get `status: 'completed'`
 */
const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    password: { type: String, required: true },
    age: { type: Number, required: true, min: 0, max: 150 },
    gender: {
      type: String,
      required: true,
      enum: ['male', 'female', 'other'],
      lowercase: true,
    },
    refreshToken: { type: String, default: null },
    appointments: [appointmentSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Never return password or refresh token in queries by default
patientSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.refreshToken;
    return ret;
  },
});

export const PatientModel = mongoose.model('Patient', patientSchema);
