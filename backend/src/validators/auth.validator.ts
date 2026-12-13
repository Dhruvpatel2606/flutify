import { z } from 'zod';

/**
 * Zod validators for auth-related requests.
 */

// Currently the auth flow is handled by Supabase Auth on the client side.
// These schemas are prepared for future server-side auth endpoints.

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(1).max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
