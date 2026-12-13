import { z } from 'zod';

/**
 * Zod validators for user-related requests.
 */

export const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url('Invalid URL').optional(),
}).refine(
  (data) => data.displayName !== undefined || data.avatarUrl !== undefined,
  { message: 'At least one field must be provided' },
);

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
