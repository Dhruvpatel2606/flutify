import { prisma } from '../database/prisma';

/**
 * Health check service.
 * Verifies database connectivity and returns system status.
 */

interface HealthStatus {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  timestamp: string;
  database: 'connected' | 'disconnected';
  uptime: number;
}

export async function getHealthStatus(): Promise<HealthStatus> {
  let dbStatus: 'connected' | 'disconnected' = 'disconnected';

  try {
    // Lightweight query to verify DB connection
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch {
    dbStatus = 'disconnected';
  }

  return {
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    service: 'Flutify Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    uptime: process.uptime(),
  };
}
