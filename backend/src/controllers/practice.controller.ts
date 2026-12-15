import { Request, Response, NextFunction } from 'express';
import {
  listExercises,
  getExerciseById,
  startSession,
  getSession,
  completeSession,
} from '../services/practice.service';
import { prisma } from '../database/prisma';
import { sendSuccess, sendPaginated, sendCreated } from '../utils/apiResponse';
import { AppError } from '../utils/appError';
import type { ExerciseCategory } from '@prisma/client';

/**
 * Practice controller.
 * Handles exercises and practice session endpoints.
 */

/**
 * GET /api/v1/practice/overview
 * Public aggregate stats from the real database.
 */
export async function getOverview(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const [totalExercises, completedSessions, avgResult, totalUsers] = await Promise.all([
      prisma.exercise.count({ where: { isActive: true } }),
      prisma.practiceSession.count({ where: { status: 'COMPLETED' } }),
      prisma.practiceResult.aggregate({
        where: { session: { status: 'COMPLETED' } },
        _avg: { accuracy: true },
      }),
      prisma.user.count(),
    ]);

    sendSuccess(res, {
      totalExercises,
      completedSessions,
      averageAccuracy: Math.round((avgResult._avg.accuracy ?? 0) * 10) / 10,
      totalUsers,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/practice/exercises
 */
export async function getExercises(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 10));
    const category = req.query.category as ExerciseCategory | undefined;

    const { exercises, total } = await listExercises({ category, page, limit });
    sendPaginated(res, exercises, total, page, limit);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/practice/exercises/:id
 */
export async function getExercise(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = req.params.id as string;
    const exercise = await getExerciseById(id);
    sendSuccess(res, exercise);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/practice/sessions
 */
export async function createSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const { exerciseId } = req.body;
    const session = await startSession(req.user.id, exerciseId);
    sendCreated(res, session, 'Practice session started');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/practice/sessions/:id
 */
export async function getSessionDetail(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const sessionId = req.params.id as string;
    const session = await getSession(sessionId, req.user.id);
    sendSuccess(res, session);
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/practice/sessions/:id/complete
 */
export async function finishSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const sessionId = req.params.id as string;
    const session = await completeSession(sessionId, req.user.id, req.body);
    sendSuccess(res, session, 'Practice session completed');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/practice/custom-riyaz
 */
export async function getCustomRiyazList(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const items = await prisma.customRiyaz.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/practice/custom-riyaz
 */
export async function createCustomRiyaz(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const title = String(req.body?.title || '').trim() || 'Custom Riyaz';
    const notes = Array.isArray(req.body?.notes) ? req.body.notes : [];
    const groupSize = Math.min(3, Math.max(1, Number(req.body?.groupSize) || 1));

    if (notes.length === 0) {
      throw AppError.badRequest('At least one swara is required');
    }

    const created = await prisma.customRiyaz.create({
      data: {
        userId: req.user.id,
        title,
        notes,
        groupSize,
      },
    });
    sendCreated(res, created, 'Custom Riyaz saved');
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/v1/practice/custom-riyaz/:id
 */
export async function deleteCustomRiyaz(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const id = req.params.id as string;
    await prisma.customRiyaz.deleteMany({
      where: { id, userId: req.user.id },
    });
    sendSuccess(res, { id }, 'Custom Riyaz deleted');
  } catch (err) {
    next(err);
  }
}
