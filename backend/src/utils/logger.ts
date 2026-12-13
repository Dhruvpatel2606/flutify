import morgan from 'morgan';
import { env } from '../config/env';

/**
 * Configured Morgan HTTP request logger.
 * - Development: colorized 'dev' format
 * - Production: Apache 'combined' format (suitable for log aggregation)
 */
export const httpLogger = morgan(
  env.NODE_ENV === 'production' ? 'combined' : 'dev',
);
