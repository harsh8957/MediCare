/**
 * Standardized API response helpers.
 *
 * WHY: The original code had inconsistent response shapes across endpoints
 * ({"status":"failed"}, {"error":"..."}, {"user":...}).
 * Consistent shape makes frontend integration and debugging far easier.
 *
 * Standard shape: { success, message, data?, error? }
 */

/**
 * Send a success response
 * @param {import('express').Response} res
 * @param {object} options
 * @param {number} [options.statusCode=200]
 * @param {string} options.message
 * @param {*} [options.data]
 */
export const sendSuccess = (res, { statusCode = 200, message, data }) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data: data ?? null,
  });
};

/**
 * Send an error response
 * @param {import('express').Response} res
 * @param {object} options
 * @param {number} [options.statusCode=500]
 * @param {string} options.message
 * @param {*} [options.error]
 */
export const sendError = (res, { statusCode = 500, message, error }) => {
  return res.status(statusCode).json({
    success: false,
    message,
    error: error ?? null,
  });
};
