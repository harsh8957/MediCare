import { z } from 'zod';

/**
 * Auth validators using Zod.
 *
 * WHY: Original code relied on `if (name && email && password)` checks.
 * Zod provides:
 * - Type coercion (string trim, email normalization)
 * - Precise error messages indicating exactly which field failed
 * - Reusable schema composition
 * - Protection against NoSQL injection via strict type enforcement
 */

export const patientSignupSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters'),
    email: z
      .string({ required_error: 'Email is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address'),
    password: z
      .string({ required_error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters'),
    age: z
      .union([z.string(), z.number()])
      .transform(Number)
      .refine((n) => n >= 0 && n <= 150, {
        message: 'Age must be between 0 and 150',
      }),
    gender: z
      .string({ required_error: 'Gender is required' })
      .trim()
      .toLowerCase()
      .refine((g) => ['male', 'female', 'other'].includes(g), {
        message: 'Gender must be male, female, or other',
      }),
  }),
});

export const doctorSignupSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters'),
    email: z
      .string({ required_error: 'Email is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address'),
    password: z
      .string({ required_error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters'),
    address: z
      .string({ required_error: 'Address is required' })
      .trim()
      .min(5, 'Please provide a complete address'),
    specialization: z
      .string({ required_error: 'Specialization is required' })
      .trim()
      .min(2, 'Specialization must be at least 2 characters'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address'),
    password: z
      .string({ required_error: 'Password is required' })
      .min(1, 'Password is required'),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z
      .string({ required_error: 'Refresh token is required' })
      .min(1, 'Refresh token is required'),
  }),
});
