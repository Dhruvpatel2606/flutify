import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/appError';

/**
 * Validation targets — which part of the request to validate.
 */
type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Generic validation middleware factory.
 * Pass a Zod schema and the request property to validate.
 *
 * @example
 * router.post('/users', validate(createUserSchema, 'body'), controller.create);
 */
export function validate(schema: ZodSchema, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const data = schema.parse(req[target]);
      // Replace the raw value with the parsed (and potentially transformed) data
      req[target] = data;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        next(AppError.unprocessable('Validation failed', details));
      } else {
        next(err);
      }
    }
  };
}
