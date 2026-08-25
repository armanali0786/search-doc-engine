import fp from 'fastify-plugin';
import type { FastifyError, FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import type { ApiErrorBody } from '@doc-engine/shared';
import { AppError } from '../lib/errors.js';

export default fp(async (app: FastifyInstance) => {
  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error instanceof AppError) {
      const body: ApiErrorBody = { error: { code: error.code, message: error.message, details: error.details } };
      reply.status(error.statusCode).send(body);
      return;
    }

    if (error instanceof ZodError) {
      const body: ApiErrorBody = {
        error: { code: 'BAD_REQUEST', message: 'Validation failed', details: error.issues },
      };
      reply.status(400).send(body);
      return;
    }

    if (error.statusCode === 429) {
      const body: ApiErrorBody = { error: { code: 'RATE_LIMITED', message: 'Too many requests' } };
      reply.status(429).send(body);
      return;
    }

    request.log.error(error);
    const body: ApiErrorBody = { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } };
    reply.status(500).send(body);
  });
});
