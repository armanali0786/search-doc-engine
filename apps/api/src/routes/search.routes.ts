import type { FastifyInstance } from 'fastify';
import { searchRequestSchema, suggestionsRequestSchema } from '@doc-engine/shared';
import { validate } from '../middleware/validate.js';
import type { Container } from '../container.js';

export async function searchRoutes(app: FastifyInstance, container: Container): Promise<void> {
  app.get(
    '/api/search',
    { preHandler: app.authenticate },
    async (request) => {
      const query = validate(searchRequestSchema, request.query);
      return container.searchService.search({
        q: query.q,
        limit: query.limit ?? 10,
        fileType: query.fileType,
        category: query.category,
        userId: request.user?.id,
      });
    },
  );

  app.get(
    '/api/search/suggestions',
    { preHandler: app.authenticate },
    async (request) => {
      const query = validate(suggestionsRequestSchema, request.query);
      return { suggestions: container.searchService.suggest(query.q, query.limit ?? 10) };
    },
  );
}
