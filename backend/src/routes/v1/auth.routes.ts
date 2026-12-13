import { Router } from 'express';
import { me, profile } from '../../controllers/auth.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

/**
 * All auth routes require authentication.
 */
router.use(authMiddleware);

/**
 * GET /api/v1/auth/me
 * Get or create the authenticated user's profile.
 */
router.get('/me', me);

/**
 * GET /api/v1/auth/profile
 * Get the authenticated user's stored profile.
 */
router.get('/profile', profile);

export default router;
