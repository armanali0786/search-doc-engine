import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import fastify from 'fastify';
import type { Container } from './container.js';
import authPlugin from './plugins/auth.js';
import errorHandlerPlugin from './plugins/error-handler.js';
import { analyticsRoutes } from './routes/analytics.routes.js';
import { authRoutes } from './routes/auth.routes.js';
import { documentsRoutes } from './routes/documents.routes.js';
import { healthRoutes } from './routes/health.routes.js';
import { searchRoutes } from './routes/search.routes.js';

export async function buildApp(container: Container) {
  const app = fastify({ loggerInstance: container.logger });

  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      const configured = container.env.CORS_ORIGIN;
      if (
        configured === '*' ||
        origin === configured ||
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return cb(null, true);
      }
      return cb(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });
  await app.register(multipart, {
    limits: { fileSize: container.env.MAX_UPLOAD_BYTES },
  });
  await app.register(rateLimit, {
    max: container.env.RATE_LIMIT_MAX,
    timeWindow: container.env.RATE_LIMIT_WINDOW_MS,
  });
  await app.register(errorHandlerPlugin);
  await app.register(authPlugin, {
    jwtSecret: container.env.JWT_SECRET,
    jwtExpiresIn: container.env.JWT_EXPIRES_IN,
  });

  await app.register((instance) => healthRoutes(instance));
  await app.register((instance) => authRoutes(instance, container));
  await app.register((instance) => documentsRoutes(instance, container));
  await app.register((instance) => searchRoutes(instance, container));
  await app.register((instance) => analyticsRoutes(instance, container));

  return app;
}
