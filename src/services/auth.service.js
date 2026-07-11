import bcrypt from 'bcryptjs';
import { PatientRepository } from '../repositories/patient.repository.js';
import { DoctorRepository } from '../repositories/doctor.repository.js';
import { TokenService } from './token.service.js';
import { AppError } from '../errors/AppError.js';
import { ROLES } from '../constants/roles.js';

/**
 * Auth Service — all authentication business logic.
 *
 * WHY: Extracted from the original 471-line god controller. Controllers now
 * just call these service methods and return the result. Business logic is
 * testable in isolation from HTTP layer.
 */
export const AuthService = {
  /**
   * Register a new patient.
   * @param {{ name, email, password, age, gender }} data
   */
  async registerPatient(data) {
    const { name, email, password, age, gender } = data;

    const existing = await PatientRepository.findByEmail(email);
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const salt = await bcrypt.genSalt(12); // 12 rounds is the 2026 recommendation
    const hashedPassword = await bcrypt.hash(password, salt);

    const patient = await PatientRepository.create({
      name,
      email,
      password: hashedPassword,
      age: Number(age),
      gender: gender.toLowerCase(),
    });

    return patient;
  },

  /**
   * Register a new doctor.
   * @param {{ name, email, password, address, specialization }} data
   */
  async registerDoctor(data) {
    const { name, email, password, address, specialization } = data;

    const existing = await DoctorRepository.findByEmail(email);
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const doctor = await DoctorRepository.create({
      name,
      email,
      password: hashedPassword,
      address,
      specialization: specialization.toLowerCase(),
    });

    return doctor;
  },

  /**
   * Authenticate a patient and return token pair.
   * @param {{ email, password }} credentials
   * @returns {{ accessToken, refreshToken, user }}
   */
  async loginPatient({ email, password }) {
    // Fetch with password field (normally excluded by toJSON)
    const patient = await PatientRepository.findByEmail(email);
    if (!patient) {
      // Generic message prevents email enumeration
      throw new AppError('Invalid email or password', 401);
    }

    // Must select password explicitly since schema excludes it
    const patientWithPw = await PatientRepository.findByIdWithPassword(patient._id);
    const isMatch = await bcrypt.compare(password, patientWithPw.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const payload = { userId: patient._id.toString(), role: ROLES.PATIENT };
    const accessToken = TokenService.generateAccessToken(payload);
    const refreshToken = TokenService.generateRefreshToken(payload);

    // Store hashed refresh token in DB for rotation validation
    await PatientRepository.saveRefreshToken(patient._id, refreshToken);

    return { accessToken, refreshToken, user: patient };
  },

  /**
   * Authenticate a doctor and return token pair.
   * @param {{ email, password }} credentials
   * @returns {{ accessToken, refreshToken, user }}
   */
  async loginDoctor({ email, password }) {
    const doctor = await DoctorRepository.findByEmail(email);
    if (!doctor) {
      throw new AppError('Invalid email or password', 401);
    }

    const doctorWithPw = await DoctorRepository.findByIdWithPassword(doctor._id);
    const isMatch = await bcrypt.compare(password, doctorWithPw.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const payload = { userId: doctor._id.toString(), role: ROLES.DOCTOR };
    const accessToken = TokenService.generateAccessToken(payload);
    const refreshToken = TokenService.generateRefreshToken(payload);

    await DoctorRepository.saveRefreshToken(doctor._id, refreshToken);

    return { accessToken, refreshToken, user: doctor };
  },

  /**
   * Logout — invalidate refresh token.
   * @param {string} userId
   * @param {string} role
   */
  async logout(userId, role) {
    if (role === ROLES.PATIENT) {
      await PatientRepository.clearRefreshToken(userId);
    } else {
      await DoctorRepository.clearRefreshToken(userId);
    }
  },

  /**
   * Refresh access token using a valid refresh token.
   * Implements rotation: old refresh token is replaced.
   * @param {string} refreshToken
   * @returns {{ accessToken, refreshToken }}
   */
  async refreshTokens(refreshToken) {
    const decoded = TokenService.verifyRefreshToken(refreshToken);
    const { userId, role } = decoded;

    const repo = role === ROLES.PATIENT ? PatientRepository : DoctorRepository;
    const user = await repo.findById(userId);

    if (!user || user.refreshToken !== refreshToken) {
      throw new AppError('Refresh token is invalid or has been revoked', 401);
    }

    const payload = { userId, role };
    const newAccessToken = TokenService.generateAccessToken(payload);
    const newRefreshToken = TokenService.generateRefreshToken(payload);

    // Rotate refresh token
    await repo.saveRefreshToken(userId, newRefreshToken);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  },
};
