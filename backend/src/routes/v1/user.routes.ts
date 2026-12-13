import { Router } from 'express';
import { getProfile, updateProfile } from '../../controllers/user.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { updateProfileSchema } from '../../validators/user.validator';

const router = Router();

/**
 * All user routes require authentication.
 */
router.use(authMiddleware);

/**
 * GET /api/v1/users/profile
 */
router.get('/profile', getProfile);

/**
 * PATCH /api/v1/users/profile
 */
router.patch('/profile', validate(updateProfileSchema, 'body'), updateProfile);

export default router;
