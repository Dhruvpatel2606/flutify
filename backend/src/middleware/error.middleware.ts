import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';
import { env } from '../config/env';

/**
 * Global error handler.
 * Must be the LAST middleware registered — Express identifies error handlers
 * by their 4-parameter signature (err, req, res, next).
 */
export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // ─── Operational errors (expected) ───
  if (err instanceof AppError) {
    const errorBody: Record<string, unknown> = {
      message: err.message,
      code: err.code,
      statusCode: err.statusCode,
    };
    if (err.details) {
      errorBody.details = err.details;
    }
    res.status(err.statusCode).json({
      success: false,
      error: errorBody,
    });
    return;
  }

  // ─── Unexpected errors (bugs) ───
  console.error('💥 Unhandled error:', err);

  const statusCode = 500;
  const message =
    env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      code: 'INTERNAL_ERROR',
      statusCode,
      ...(env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
}
