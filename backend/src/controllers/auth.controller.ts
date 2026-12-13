import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { getOrCreateUser, getCurrentUser } from '../services/auth.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';

/**
 * Auth controller.
 * Handles authenticated user identity endpoints.
 */

/**
 * GET /api/v1/auth/me
 * Returns the authenticated user's profile, creating it if first login.
 */
export async function me(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const user = await getOrCreateUser(req.user);
    sendSuccess(res, user, 'Authenticated user retrieved');
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/auth/profile
 * Returns the authenticated user's stored profile (does NOT create).
 */
export async function profile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const user = await getCurrentUser(req.user.id);
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
}
