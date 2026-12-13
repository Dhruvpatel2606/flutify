import { Router } from 'express';
import v1Routes from './v1';

/**
 * Top-level route aggregator.
 * Supports API versioning — new versions can be added as /api/v2, etc.
 */
const router = Router();

router.use('/v1', v1Routes);

export default router;
