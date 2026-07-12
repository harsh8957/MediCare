/**
 * Wraps async route handlers to eliminate repetitive try/catch blocks.
 *
 * WHY: The original code had try/catch in every controller function. This
 * wrapper forwards any unhandled promise rejection to Express's next()
 * which routes it to the global error handler.
 *
 * @param {Function} fn - async Express route handler
 * @returns {Function} Express middleware
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
