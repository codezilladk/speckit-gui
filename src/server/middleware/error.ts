/**
 * Error handling middleware for Express
 */

import { Request, Response, NextFunction } from 'express';
import type { ApiError } from '../../shared/types.js';

/** Custom error class with status code */
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/** Create a 404 Not Found error */
export function notFound(message: string, details?: Record<string, unknown>): HttpError {
  return new HttpError(404, 'NOT_FOUND', message, details);
}

/** Create a 400 Bad Request error */
export function badRequest(message: string, details?: Record<string, unknown>): HttpError {
  return new HttpError(400, 'BAD_REQUEST', message, details);
}

/** Create a 500 Internal Server Error */
export function internalError(message: string, details?: Record<string, unknown>): HttpError {
  return new HttpError(500, 'INTERNAL_ERROR', message, details);
}

/**
 * Express error handling middleware
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('Error:', err);

  if (err instanceof HttpError) {
    const response: ApiError = {
      error: err.code,
      message: err.message,
      details: err.details,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  // Unknown error
  const response: ApiError = {
    error: 'INTERNAL_ERROR',
    message: err.message || 'An unexpected error occurred',
  };
  res.status(500).json(response);
}

/**
 * Async handler wrapper to catch promise rejections
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
