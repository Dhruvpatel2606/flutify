import { prisma } from '../database/prisma';
import { AppError } from '../utils/appError';

/**
 * User service.
 * Business logic for user profile operations.
 */

interface UpdateProfileData {
  displayName?: string;
  avatarUrl?: string;
}

/**
 * Get a user's profile by ID.
 */
export async function getUserProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      displayName: true,
      avatarUrl: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw AppError.notFound('User');
  }

  return user;
}

/**
 * Update a user's profile.
 */
export async function updateUserProfile(userId: string, data: UpdateProfileData) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw AppError.notFound('User');
  }

  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.displayName !== undefined && { displayName: data.displayName }),
      ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
    },
    select: {
      id: true,
      email: true,
      displayName: true,
      avatarUrl: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}
