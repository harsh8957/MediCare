import { sendError } from '../utils/apiResponse.js';

/**
 * Validation middleware factory.
 *
 * WHY: Wraps a Zod schema and formats validation errors into a consistent
 * API response. Keeps validation concerns out of controllers entirely.
 *
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 * @returns Express middleware
 */
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    const errors = result.error.errors.map((e) => ({
      field: e.path.slice(1).join('.'), // Remove leading 'body' from path
      message: e.message,
    }));

    return sendError(res, {
      statusCode: 422,
      message: 'Validation failed',
      error: errors,
    });
  }

  // Assign parsed (sanitized & coerced) values back to req
  if (result.data.body) req.body = result.data.body;
  if (result.data.params) req.params = result.data.params;
  if (result.data.query) req.query = result.data.query;

  next();
};
