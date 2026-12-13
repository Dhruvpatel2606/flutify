import { Request, Response, NextFunction } from 'express';
import { getUserProfile, updateUserProfile } from '../services/user.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';

/**
 * User controller.
 * Handles user profile CRUD operations.
 */

/**
 * GET /api/v1/users/profile
 */
export async function getProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const user = await getUserProfile(req.user.id);
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/users/profile
 */
export async function updateProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw AppError.unauthorized();
    }

    const user = await updateUserProfile(req.user.id, req.body);
    sendSuccess(res, user, 'Profile updated');
  } catch (err) {
    next(err);
  }
}
