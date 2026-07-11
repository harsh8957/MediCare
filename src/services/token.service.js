import jwt from 'jsonwebtoken';
import { AppError } from '../errors/AppError.js';

/**
 * Token Service — centralizes all JWT operations.
 *
 * WHY: Original code scattered jwt.sign() and jwt.verify() across multiple files
 * with no expiry tracking or refresh token support. Centralizing here:
 * - Makes it easy to rotate secrets
 * - Supports refresh token rotation (old token invalidated on use)
 * - Clear separation of access token (short-lived) vs refresh token (long-lived)
 */
export const TokenService = {
  /**
   * Generate a short-lived access token (default: 15m from env)
   * @param {object} payload - { userId, role }
   * @returns {string} JWT access token
   */
  generateAccessToken(payload) {
    return jwt.sign(payload, process.env.JWT_SECRET_KEY, {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    });
  },

  /**
   * Generate a long-lived refresh token (default: 7d from env)
   * @param {object} payload - { userId, role }
   * @returns {string} JWT refresh token
   */
  generateRefreshToken(payload) {
    return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    });
  },

  /**
   * Verify an access token. Throws AppError on failure.
   * @param {string} token
   * @returns {{ userId: string, role: string }}
   */
  verifyAccessToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET_KEY);
    } catch (err) {
      throw new AppError(
        err.name === 'TokenExpiredError'
          ? 'Access token has expired'
          : 'Invalid access token',
        401
      );
    }
  },

  /**
   * Verify a refresh token. Throws AppError on failure.
   * @param {string} token
   * @returns {{ userId: string, role: string }}
   */
  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (err) {
      throw new AppError(
        err.name === 'TokenExpiredError'
          ? 'Refresh token has expired, please log in again'
          : 'Invalid refresh token',
        401
      );
    }
  },
};
