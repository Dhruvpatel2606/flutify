import { PrismaClient } from '@prisma/client';
import { env } from '../config/env';

/**
 * Prisma client singleton.
 * In development, we store the client on `globalThis` to prevent
 * creating multiple instances during hot-reload (nodemon restarts).
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['warn', 'error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
