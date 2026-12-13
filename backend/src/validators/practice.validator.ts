import { z } from 'zod';

/**
 * Zod validators for practice-related requests.
 */

export const startSessionSchema = z.object({
  exerciseId: z.string().uuid('Invalid exercise ID'),
});

export const completeSessionSchema = z.object({
  durationSeconds: z.number().int().min(0),
  accuracy: z.number().min(0).max(100),
  score: z.number().int().min(0),
  pitchData: z.any().optional(),
  feedback: z.any().optional(),
});

export const listExercisesQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
  category: z.enum(['BASIC_NOTES', 'SARGAMS', 'ALANKARS']).optional(),
});

export type StartSessionInput = z.infer<typeof startSessionSchema>;
export type CompleteSessionInput = z.infer<typeof completeSessionSchema>;
export type ListExercisesQuery = z.infer<typeof listExercisesQuerySchema>;
