import type { FastifyInstance } from 'fastify';
import type { RelatedDocument } from '@doc-engine/shared';
import { AppError } from '../lib/errors.js';
import type { Container } from '../container.js';

interface DocumentParams {
  id: string;
}

export async function documentsRoutes(app: FastifyInstance, container: Container): Promise<void> {
  app.post(
    '/api/documents',
    { preHandler: app.authenticate },
    async (request, reply) => {
      const file = await request.file();
      if (!file) throw AppError.badRequest('No file provided');

      const buffer = await file.toBuffer();
      const category = typeof file.fields.category === 'object' && 'value' in file.fields.category
        ? String(file.fields.category.value)
        : undefined;

      const metadata = await container.documentService.upload({
        ownerId: request.user!.id,
        filename: file.filename,
        contentType: file.mimetype,
        category,
        buffer,
        maxBytes: container.env.MAX_UPLOAD_BYTES,
      });

      reply.status(201).send(metadata);
    },
  );

  app.get(
    '/api/documents',
    { preHandler: app.authenticate },
    async (request) => container.documentService.list(request.user!.id),
  );

  app.get<{ Params: DocumentParams }>(
    '/api/documents/:id',
    { preHandler: app.authenticate },
    async (request) => container.documentService.get(request.params.id, request.user!.id),
  );

  app.delete<{ Params: DocumentParams }>(
    '/api/documents/:id',
    { preHandler: app.authenticate },
    async (request, reply) => {
      await container.documentService.delete(request.params.id, request.user!.id);
      reply.status(204).send();
    },
  );

  app.get<{ Params: DocumentParams }>(
    '/api/documents/:id/related',
    { preHandler: app.authenticate },
    async (request) => {
      const related: RelatedDocument[] = container.searchIndex
        .related(request.params.id, 10)
        .map((entry) => {
          const meta = container.searchIndex.getByUuid(entry.documentId);
          return {
            id: entry.documentId,
            filename: meta?.filename ?? 'unknown',
            relationship: entry.relationship,
          };
        });
      return { related };
    },
  );
}
