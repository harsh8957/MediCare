/**
 * Custom operational error class.
 *
 * WHY: Distinguishes between operational errors (expected, like "user not found")
 * and programmer errors (unexpected, like null pointer). The global error handler
 * can then decide whether to expose the message to the client.
 */
export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error description
   * @param {number} statusCode - HTTP status code to send
   * @param {boolean} [isOperational=true] - If false, error is a programmer bug
   */
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';

    // Capture stack trace, excluding the constructor call itself
    Error.captureStackTrace(this, this.constructor);
  }
}
