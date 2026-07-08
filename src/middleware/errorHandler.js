import { sendError } from '../utils/apiResponse.js';

/**
 * Global error handling middleware.
 *
 * WHY: Original code had no centralized error handling. Every controller had
 * its own try/catch, some sent status 400 for all errors, some sent 500, some
 * sent raw error messages that could leak stack traces in production.
 *
 * This handler:
 * - Distinguishes operational errors (AppError) from programmer bugs
 * - Never leaks stack traces in production
 * - Handles specific mongoose and JWT errors gracefully
 * - Returns consistent { success, message, error } shape
 */
const errorHandler = (err, req, res, next) => {
  let { message, statusCode, isOperational } = err;

  // Default to 500 for unhandled errors
  statusCode = statusCode || 500;

  // ── Mongoose: duplicate key (unique constraint) ──────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    message = `An account with this ${field} already exists.`;
    statusCode = 409;
    isOperational = true;
  }

  // ── Mongoose: validation error ───────────────────────────────────────
  if (err.name === 'ValidationError') {
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    statusCode = 422;
    isOperational = true;
  }

  // ── Mongoose: invalid ObjectId ───────────────────────────────────────
  if (err.name === 'CastError') {
    message = `Invalid value for field: ${err.path}`;
    statusCode = 400;
    isOperational = true;
  }

  // ── JWT errors ───────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    message = 'Invalid token. Please log in again.';
    statusCode = 401;
    isOperational = true;
  }
  if (err.name === 'TokenExpiredError') {
    message = 'Your session has expired. Please log in again.';
    statusCode = 401;
    isOperational = true;
  }

  // Log non-operational (programmer) errors with full stack
  if (!isOperational) {
    console.error('💥 PROGRAMMER ERROR:', err);
  }

  // In production, hide details of non-operational errors
  const isDev = process.env.NODE_ENV === 'development';
  const responseMessage =
    isOperational || isDev ? message : 'Something went wrong. Please try again later.';

  return sendError(res, {
    statusCode,
    message: responseMessage,
    error: isDev && !isOperational ? err.stack : undefined,
  });
};

export default errorHandler;
