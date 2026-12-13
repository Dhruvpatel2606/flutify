import { Router } from 'express';
import healthRoutes from './health.routes';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import practiceRoutes from './practice.routes';
import progressRoutes from './progress.routes';

/**
 * API v1 route aggregator.
 * All routes are mounted under /api/v1.
 */
const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/practice', practiceRoutes);
router.use('/progress', progressRoutes);

export default router;
