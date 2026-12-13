import { Request, Response, NextFunction } from 'express';
import { getHealthStatus } from '../services/health.service';
import { sendSuccess } from '../utils/apiResponse';

/**
 * Health check controller.
 */
export async function healthCheck(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const status = await getHealthStatus();
    sendSuccess(res, status);
  } catch (err) {
    next(err);
  }
}
