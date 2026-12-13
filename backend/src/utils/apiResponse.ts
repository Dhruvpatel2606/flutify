import { Response } from 'express';
import type { ApiSuccessResponse, ApiErrorResponse, PaginatedResponse } from '../types';

/**
 * Standardized API response helpers.
 * Ensures every endpoint returns a consistent JSON shape.
 */

/** Send a success response */
export function sendSuccess<T>(
  res: Response,
  data: T,
  message?: string,
  statusCode = 200,
): void {
  const response: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(message && { message }),
  };
  res.status(statusCode).json(response);
}

/** Send a created response (201) */
export function sendCreated<T>(res: Response, data: T, message?: string): void {
  sendSuccess(res, data, message, 201);
}

/** Send a no-content response (204) */
export function sendNoContent(res: Response): void {
  res.status(204).send();
}

/** Send an error response */
export function sendError(
  res: Response,
  message: string,
  statusCode: number,
  code: string,
  details?: unknown,
): void {
  const errorBody: ApiErrorResponse['error'] = {
    message,
    code,
    statusCode,
  };
  if (details) {
    errorBody.details = details;
  }
  const response: ApiErrorResponse = {
    success: false,
    error: errorBody,
  };
  res.status(statusCode).json(response);
}

/** Send a paginated response */
export function sendPaginated<T>(
  res: Response,
  data: T[],
  total: number,
  page: number,
  limit: number,
): void {
  const response: PaginatedResponse<T> = {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
  res.status(200).json(response);
}
