import { prisma } from '../database/prisma';

/**
 * Progress service.
 * Business logic for user progress and statistics.
 * Placeholder implementation — will be expanded with real analytics later.
 */

/**
 * Get aggregate practice statistics for a user.
 */
export async function getUserStats(userId: string) {
  const [totalSessions, completedSessions, totalPracticeTime, avgResult] = await Promise.all([
    prisma.practiceSession.count({
      where: { userId },
    }),
    prisma.practiceSession.count({
      where: { userId, status: 'COMPLETED' },
    }),
    prisma.practiceSession.aggregate({
      where: { userId, status: 'COMPLETED' },
      _sum: { durationSeconds: true },
    }),
    prisma.practiceResult.aggregate({
      where: { session: { userId, status: 'COMPLETED' } },
      _avg: { accuracy: true },
    }),
  ]);

  return {
    totalSessions,
    completedSessions,
    totalPracticeTimeSeconds: totalPracticeTime._sum.durationSeconds ?? 0,
    averageAccuracy: Math.round(avgResult._avg.accuracy ?? 0),
    completionRate:
      totalSessions > 0
        ? Math.round((completedSessions / totalSessions) * 100)
        : 0,
  };
}

/**
 * Get recent practice history for a user.
 */
export async function getPracticeHistory(
  userId: string,
  page: number,
  limit: number,
) {
  const skip = (page - 1) * limit;

  const [sessions, total] = await Promise.all([
    prisma.practiceSession.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { startedAt: 'desc' },
      include: {
        exercise: {
          select: {
            title: true,
            category: true,
            difficulty: true,
          },
        },
        result: {
          select: {
            accuracy: true,
            score: true,
          },
        },
      },
    }),
    prisma.practiceSession.count({ where: { userId } }),
  ]);

  return { sessions, total };
}
