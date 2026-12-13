import { prisma } from '../database/prisma';
import { AppError } from '../utils/appError';
import type { ExerciseCategory } from '@prisma/client';

/**
 * Practice service.
 * Business logic for exercises and practice sessions.
 */

interface ListExercisesParams {
  category?: ExerciseCategory;
  page: number;
  limit: number;
}

/**
 * List all active exercises, optionally filtered by category.
 */
export async function listExercises(params: ListExercisesParams) {
  const { category, page, limit } = params;
  const skip = (page - 1) * limit;

  const where = {
    isActive: true,
    ...(category && { category }),
  };

  const [exercises, total] = await Promise.all([
    prisma.exercise.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        title: true,
        category: true,
        difficulty: true,
        description: true,
        tempo: true,
        createdAt: true,
      },
    }),
    prisma.exercise.count({ where }),
  ]);

  return { exercises, total };
}

/**
 * Get a single exercise by ID.
 */
export async function getExerciseById(id: string) {
  const exercise = await prisma.exercise.findUnique({
    where: { id },
  });

  if (!exercise) {
    throw AppError.notFound('Exercise');
  }

  return exercise;
}

/**
 * Start a new practice session.
 * Placeholder — will be expanded with real session logic later.
 */
export async function startSession(userId: string, exerciseId: string) {
  // Verify exercise exists
  const exercise = await prisma.exercise.findUnique({
    where: { id: exerciseId },
  });

  if (!exercise) {
    throw AppError.notFound('Exercise');
  }

  return prisma.practiceSession.create({
    data: {
      userId,
      exerciseId,
    },
    include: {
      exercise: {
        select: {
          title: true,
          category: true,
          difficulty: true,
        },
      },
    },
  });
}

/**
 * Get a practice session by ID.
 */
export async function getSession(sessionId: string, userId: string) {
  const session = await prisma.practiceSession.findFirst({
    where: {
      id: sessionId,
      userId,
    },
    include: {
      exercise: {
        select: {
          title: true,
          category: true,
          difficulty: true,
        },
      },
      result: true,
    },
  });

  if (!session) {
    throw AppError.notFound('Practice session');
  }

  return session;
}

interface CompleteSessionData {
  durationSeconds: number;
  accuracy: number;
  score: number;
  pitchData?: unknown;
  feedback?: unknown;
}

/**
 * Complete a practice session and record its result.
 */
export async function completeSession(
  sessionId: string,
  userId: string,
  data: CompleteSessionData,
) {
  const existing = await prisma.practiceSession.findFirst({
    where: { id: sessionId, userId },
  });

  if (!existing) {
    throw AppError.notFound('Practice session');
  }

  return prisma.practiceSession.update({
    where: { id: sessionId },
    data: {
      status: 'COMPLETED',
      completedAt: new Date(),
      durationSeconds: data.durationSeconds,
      result: {
        upsert: {
          create: {
            accuracy: data.accuracy,
            score: data.score,
            pitchData: data.pitchData ?? undefined,
            feedback: data.feedback ?? undefined,
          },
          update: {
            accuracy: data.accuracy,
            score: data.score,
            pitchData: data.pitchData ?? undefined,
            feedback: data.feedback ?? undefined,
          },
        },
      },
    },
    include: {
      exercise: {
        select: {
          title: true,
          category: true,
          difficulty: true,
        },
      },
      result: true,
    },
  });
}
