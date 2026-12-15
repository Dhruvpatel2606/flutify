import { Request, Response, NextFunction } from 'express';
import { getUserStats, getPracticeHistory } from '../services/progress.service';
import { prisma } from '../database/prisma';
import { sendSuccess, sendPaginated } from '../utils/apiResponse';
import { AppError } from '../utils/appError';

/**
 * Progress controller.
 * Handles user progress and statistics endpoints.
 */

/**
 * GET /api/v1/progress/stats
 */
export async function getStats(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const stats = await getUserStats(req.user.id);
    sendSuccess(res, stats);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/progress/history
 */
export async function getHistory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 10));

    const { sessions, total } = await getPracticeHistory(req.user.id, page, limit);
    sendPaginated(res, sessions, total, page, limit);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/progress/daily-routine?dateKey=YYYY-MM-DD
 */
export async function getDailyRoutine(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const dateKey = String(req.query.dateKey || new Date().toISOString().slice(0, 10));
    const row = await prisma.dailyRoutineProgress.findUnique({
      where: { userId_dateKey: { userId: req.user.id, dateKey } },
    });

    const completedIds = Array.isArray(row?.completedIds) ? row.completedIds : [];
    sendSuccess(res, { dateKey, completedIds });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/progress/daily-routine
 */
export async function markDailyRoutine(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const dateKey = String(req.body?.dateKey || new Date().toISOString().slice(0, 10));
    const routineId = String(req.body?.routineId || '').trim();
    if (!routineId) {
      throw AppError.badRequest('routineId is required');
    }

    const existing = await prisma.dailyRoutineProgress.findUnique({
      where: { userId_dateKey: { userId: req.user.id, dateKey } },
    });
    const current = Array.isArray(existing?.completedIds) ? (existing.completedIds as string[]) : [];
    const nextIds = current.includes(routineId) ? current : [...current, routineId];

    await prisma.dailyRoutineProgress.upsert({
      where: { userId_dateKey: { userId: req.user.id, dateKey } },
      update: { completedIds: nextIds },
      create: {
        userId: req.user.id,
        dateKey,
        completedIds: nextIds,
      },
    });

    sendSuccess(res, { dateKey, completedIds: nextIds });
  } catch (err) {
    next(err);
  }
}
