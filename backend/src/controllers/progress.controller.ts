import { Request, Response, NextFunction } from 'express';
import { getUserStats, getPracticeHistory } from '../services/progress.service';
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
