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
  const [totalSessions, completedSessions, totalPracticeTime, avgResult, completedDates] = await Promise.all([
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
    prisma.practiceSession.findMany({
      where: { userId, status: 'COMPLETED', completedAt: { not: null } },
      select: { completedAt: true },
      orderBy: { completedAt: 'desc' },
      take: 90,
    }),
  ]);

  const currentStreak = computeDayStreak(
    completedDates.map((s) => s.completedAt).filter(Boolean) as Date[],
  );

  return {
    totalSessions,
    completedSessions,
    totalPracticeTimeSeconds: totalPracticeTime._sum.durationSeconds ?? 0,
    averageAccuracy: Math.round(avgResult._avg.accuracy ?? 0),
    currentStreak,
    completionRate:
      totalSessions > 0
        ? Math.round((completedSessions / totalSessions) * 100)
        : 0,
  };
}

function computeDayStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;
  const dayKeys = new Set(dates.map((d) => d.toISOString().slice(0, 10)));
  const today = new Date();
  const todayKey = today.toISOString().slice(0, 10);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  if (!dayKeys.has(todayKey) && !dayKeys.has(yesterdayKey)) {
    return 0;
  }

  let streak = 0;
  const cursor = new Date(dayKeys.has(todayKey) ? today : yesterday);
  while (dayKeys.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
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
