import { z } from 'zod';

export const DOCUMENT_STATUSES = [
  'UPLOADING',
  'INDEXING',
  'READY',
  'FAILED',
  'DELETING',
  'DELETED',
] as const;

export const documentStatusSchema = z.enum(DOCUMENT_STATUSES);
export type DocumentStatus = z.infer<typeof documentStatusSchema>;

export const SUPPORTED_CONTENT_TYPES = [
  'text/plain',
  'text/markdown',
  'application/json',
  'text/csv',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const documentMetadataSchema = z.object({
  id: z.string().uuid(),
  filename: z.string().min(1).max(255),
  contentType: z.enum(SUPPORTED_CONTENT_TYPES),
  size: z.number().int().nonnegative(),
  ownerId: z.string().uuid(),
  category: z.string().max(100).optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  version: z.number().int().positive(),
  status: documentStatusSchema,
  checksum: z.string(),
});
export type DocumentMetadata = z.infer<typeof documentMetadataSchema>;

export const uploadDocumentRequestSchema = z.object({
  filename: z.string().min(1).max(255),
  contentType: z.enum(SUPPORTED_CONTENT_TYPES),
  category: z.string().max(100).optional(),
});
export type UploadDocumentRequest = z.infer<typeof uploadDocumentRequestSchema>;

export const relatedDocumentSchema = z.object({
  id: z.string().uuid(),
  filename: z.string(),
  relationship: z.enum(['shared_keywords', 'reference', 'link', 'category', 'project']),
});
export type RelatedDocument = z.infer<typeof relatedDocumentSchema>;
