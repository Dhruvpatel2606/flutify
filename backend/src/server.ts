import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { env } from './config';
import { prisma } from './database/prisma';
import { httpLogger } from './utils/logger';
import apiRoutes from './routes';
import { notFoundMiddleware } from './middleware/notFound.middleware';
import { errorMiddleware } from './middleware/error.middleware';

/**
 * ─── Flutify Backend Server ───
 *
 * Startup order:
 * 1. Environment validation (Zod — crashes if invalid)
 * 2. Express app creation
 * 3. Middleware stack
 * 4. Routes
 * 5. Error handlers
 * 6. Database connection
 * 7. Listen
 * 8. Graceful shutdown registration
 */

const app = express();

// ─── Security ───
app.use(helmet());
const allowedOrigins = env.CORS_ORIGIN
  ? env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use(
  cors({
    origin: env.NODE_ENV === 'production' ? allowedOrigins : ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// ─── Body Parsing & Compression ───
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(compression());

// ─── Logging ───
app.use(httpLogger);

// ─── API Routes ───
app.use('/api', apiRoutes);

// ─── Error Handling ───
app.use(notFoundMiddleware);
app.use(errorMiddleware);

// ─── Server Startup ───
async function startServer(): Promise<void> {
  try {
    // Verify database connection
    await prisma.$connect();
    // eslint-disable-next-line no-console
    console.log('✅ Database connected');

    const server = app.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`
🎵 Flutify Backend is running!
   ├─ Port:        ${env.PORT}
   ├─ Environment: ${env.NODE_ENV}
   ├─ Health:      http://localhost:${env.PORT}/api/v1/health
   └─ API Base:    http://localhost:${env.PORT}/api/v1
      `);
    });

    // ─── Graceful Shutdown ───
    const shutdown = async (signal: string): Promise<void> => {
      // eslint-disable-next-line no-console
      console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);

      server.close(async () => {
        await prisma.$disconnect();
        // eslint-disable-next-line no-console
        console.log('👋 Server closed. Goodbye!');
        process.exit(0);
      });

      // Force shutdown after 10s
      setTimeout(() => {
        console.error('⚠️  Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('💥 Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();

export default app;
