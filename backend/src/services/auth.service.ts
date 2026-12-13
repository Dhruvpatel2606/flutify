import { prisma } from '../database/prisma';
import { AppError } from '../utils/appError';
import type { AuthUser } from '../types';

/**
 * Auth service.
 * Handles user profile creation/retrieval after Supabase Auth verification.
 */

/**
 * Get or create a user record from Supabase Auth data.
 * Called after successful JWT verification to ensure the user exists in our DB.
 */
export async function getOrCreateUser(authUser: AuthUser) {
  const existing = await prisma.user.findUnique({
    where: { id: authUser.id },
  });

  if (existing) {
    return existing;
  }

  // First time user — create a profile
  return prisma.user.create({
    data: {
      id: authUser.id,
      email: authUser.email,
    },
  });
}

/**
 * Get the current authenticated user's profile.
 */
export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw AppError.notFound('User');
  }

  return user;
}
