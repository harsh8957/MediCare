import mongoose from 'mongoose';

/**
 * Appointment sub-document schema — same structure as Patient's.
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
 * Doctor schema.
 *
 * WHY improvements:
 * - `email` has unique index
 * - `specialization` lowercased for consistent search (case-insensitive lookup)
 * - `specialization` indexed for faster /findDoctor queries
 * - `isVerified` flag — in future can require admin approval for doctors
 * - Removed `age` and `gender` that appeared in the portal but weren't in the schema
 */
const doctorSchema = new mongoose.Schema(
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
    address: { type: String, required: true, trim: true },
    specialization: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true, // Index for fast specialization search
    },
    refreshToken: { type: String, default: null },
    appointments: [appointmentSchema],
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: true }, // Future: admin approval
  },
  { timestamps: true }
);

// Never expose password or refresh token
doctorSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.refreshToken;
    return ret;
  },
});

export const DoctorModel = mongoose.model('Doctor', doctorSchema);
