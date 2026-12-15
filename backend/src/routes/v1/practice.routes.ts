import { Router } from 'express';
import {
  getOverview,
  getExercises,
  getExercise,
  createSession,
  getSessionDetail,
  finishSession,
  getCustomRiyazList,
  createCustomRiyaz,
  deleteCustomRiyaz,
} from '../../controllers/practice.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { startSessionSchema, completeSessionSchema } from '../../validators/practice.validator';

const router = Router();

// ─── Public Routes ───

/**
 * GET /api/v1/practice/overview
 * Public platform stats from database.
 */
router.get('/overview', getOverview);

/**
 * GET /api/v1/practice/exercises
 * List all exercises (paginated, optionally filtered by category).
 */
router.get('/exercises', getExercises);

/**
 * GET /api/v1/practice/exercises/:id
 * Get a single exercise by ID.
 */
router.get('/exercises/:id', getExercise);

// ─── Protected Routes ───

/**
 * POST /api/v1/practice/sessions
 * Start a new practice session.
 */
router.post(
  '/sessions',
  authMiddleware,
  validate(startSessionSchema, 'body'),
  createSession,
);

/**
 * GET /api/v1/practice/sessions/:id
 * Get a practice session by ID.
 */
router.get('/sessions/:id', authMiddleware, getSessionDetail);

/**
 * PATCH /api/v1/practice/sessions/:id/complete
 * Complete a practice session and save results.
 */
router.patch(
  '/sessions/:id/complete',
  authMiddleware,
  validate(completeSessionSchema, 'body'),
  finishSession,
);

router.get('/custom-riyaz', authMiddleware, getCustomRiyazList);
router.post('/custom-riyaz', authMiddleware, createCustomRiyaz);
router.delete('/custom-riyaz/:id', authMiddleware, deleteCustomRiyaz);

export default router;
