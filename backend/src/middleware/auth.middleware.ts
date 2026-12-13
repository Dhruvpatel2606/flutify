import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { createUserClient } from '../config';
import { AppError } from '../utils/appError';

/**
 * Authentication middleware.
 * Extracts the Bearer token from the Authorization header,
 * verifies it with Supabase Auth, and attaches the user to req.user.
 */
export async function authMiddleware(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('Missing or invalid Authorization header');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw AppError.unauthorized('No token provided');
    }

    // Verify the JWT with Supabase using the user's token
    const userClient = createUserClient(token);
    const {
      data: { user },
      error,
    } = await userClient.auth.getUser();

    if (error || !user) {
      throw AppError.unauthorized('Invalid or expired token');
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email ?? '',
      role: user.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}
