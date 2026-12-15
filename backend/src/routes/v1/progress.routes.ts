import { Router } from 'express';
import { getStats, getHistory, getDailyRoutine, markDailyRoutine } from '../../controllers/progress.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

/**
 * All progress routes require authentication.
 */
router.use(authMiddleware);

/**
 * GET /api/v1/progress/stats
 * Get aggregate practice statistics.
 */
router.get('/stats', getStats);

/**
 * GET /api/v1/progress/history
 * Get paginated practice history.
 */
router.get('/history', getHistory);
router.get('/daily-routine', getDailyRoutine);
router.post('/daily-routine', markDailyRoutine);

export default router;
