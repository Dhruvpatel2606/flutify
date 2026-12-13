/**
 * Standardized API response types used across all endpoints.
 */

/** Successful response wrapper */
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

/** Error response wrapper */
export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    statusCode: number;
    details?: unknown;
  };
}

/** Union type for any API response */
export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

/** Paginated response wrapper */
export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** Pagination query parameters */
export interface PaginationParams {
  page: number;
  limit: number;
}

import { Request } from 'express';

/** Authenticated user payload attached to requests */
export interface AuthUser {
  id: string;
  email: string;
  role?: string;
}

/** Express Request with attached AuthUser */
export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

