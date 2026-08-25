import type { FastifyInstance } from 'fastify';
import { analyticsRangeRequestSchema } from '@doc-engine/shared';
import { validate } from '../middleware/validate.js';
import type { Container } from '../container.js';

export async function analyticsRoutes(app: FastifyInstance, container: Container): Promise<void> {
  app.get(
    '/api/analytics/searches',
    { preHandler: app.authenticate },
    async (request) => {
      const range = validate(analyticsRangeRequestSchema, request.query);
      return container.analyticsService.summary(new Date(range.from).getTime(), new Date(range.to).getTime());
    },
  );
}
