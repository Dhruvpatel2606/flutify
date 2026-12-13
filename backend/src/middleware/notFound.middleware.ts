import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';

/**
 * 404 handler for unmatched routes.
 * Must be registered AFTER all route definitions and BEFORE the error handler.
 */
export function notFoundMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl}`));
}
