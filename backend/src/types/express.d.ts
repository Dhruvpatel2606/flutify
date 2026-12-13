import { AuthUser } from './api.types';

/**
 * Extends the Express Request interface to include authenticated user data.
 * Compatible with Express 4 and Express 5.
 */
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

