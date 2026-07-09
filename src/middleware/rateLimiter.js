import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/apiResponse.js';

/**
 * Rate limiters for different endpoint categories.
 *
 * WHY: Original had no rate limiting, making it vulnerable to:
 * - Brute force login attacks
 * - API abuse
 * - DDoS (denial of service)
 */

// Strict limiter for login endpoints — prevents brute force
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // max 5 login attempts per window per IP
  skipSuccessfulRequests: true, // Only count failed attempts
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    sendError(res, {
      statusCode: 429,
      message:
        'Too many login attempts from this IP. Please try again after 15 minutes.',
    });
  },
});

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    sendError(res, {
      statusCode: 429,
      message: 'Too many requests. Please slow down.',
    });
  },
});

// Strict limiter for registration (prevent spam accounts)
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // max 3 registrations per hour per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    sendError(res, {
      statusCode: 429,
      message: 'Too many registration attempts. Please try again after an hour.',
    });
  },
});
