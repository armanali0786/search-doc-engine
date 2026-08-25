import { createHash, randomUUID } from 'node:crypto';
import path from 'node:path';
import type { DocumentMetadata } from '@doc-engine/shared';
import { SUPPORTED_CONTENT_TYPES } from '@doc-engine/shared';
import type { DocumentsRepository } from '../db/documents.repository.js';
import { AppError } from '../lib/errors.js';
import type { ObjectStorage } from '../storage/object-storage.js';
import type { IndexingService } from './indexing.service.js';
import type { SearchIndex } from '../domain/indexing/search-index.js';

export interface UploadDocumentInput {
  ownerId: string;
  filename: string;
  contentType: string;
  category?: string | undefined;
  buffer: Buffer;
  maxBytes: number;
}

function toMetadata(record: {
  id: string;
  ownerId: string;
  filename: string;
  contentType: string;
  size: number;
  category: string | null;
  status: string;
  checksum: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}): DocumentMetadata {
  return {
    id: record.id,
    filename: record.filename,
    contentType: record.contentType as DocumentMetadata['contentType'],
    size: record.size,
    ownerId: record.ownerId,
    category: record.category ?? undefined,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    version: record.version,
    status: record.status as DocumentMetadata['status'],
    checksum: record.checksum,
  };
}

export class DocumentService {
  constructor(
    private readonly documents: DocumentsRepository,
    private readonly storage: ObjectStorage,
    private readonly indexing: IndexingService,
    private readonly searchIndex: SearchIndex,
  ) {}

  async upload(input: UploadDocumentInput): Promise<DocumentMetadata> {
    if (!SUPPORTED_CONTENT_TYPES.includes(input.contentType as (typeof SUPPORTED_CONTENT_TYPES)[number])) {
      throw AppError.unsupportedMediaType(`Unsupported content type: ${input.contentType}`);
    }
    if (input.buffer.byteLength > input.maxBytes) {
      throw AppError.payloadTooLarge();
    }

    const sanitizedFilename = path.basename(input.filename).replace(/[^\w.\- ]/g, '_');
    const checksum = createHash('sha256').update(input.buffer).digest('hex');
    const storageKey = `${input.ownerId}/${randomUUID()}-${sanitizedFilename}`;

    await this.storage.put(storageKey, input.buffer);

    const record = await this.documents.create({
      ownerId: input.ownerId,
      filename: sanitizedFilename,
      contentType: input.contentType,
      size: input.buffer.byteLength,
      category: input.category,
      checksum,
      storageKey,
    });

    this.indexing.enqueue(record.id);
    return toMetadata(record);
  }

  async list(requesterId: string): Promise<DocumentMetadata[]> {
    const records = await this.documents.listAll(requesterId);
    return records.map(toMetadata);
  }

  async get(documentId: string, requesterId: string): Promise<DocumentMetadata> {
    const record = await this.documents.findById(documentId);
    if (!record) throw AppError.notFound('Document not found');
    if (record.ownerId !== requesterId) throw AppError.unauthorized();
    return toMetadata(record);
  }

  async delete(documentId: string, requesterId: string): Promise<void> {
    const record = await this.documents.findById(documentId);
    if (!record) throw AppError.notFound('Document not found');
    if (record.ownerId !== requesterId) throw AppError.unauthorized();

    await this.documents.updateStatus(documentId, 'DELETING');
    this.searchIndex.removeDocument(documentId);
    await this.storage.delete(record.storageKey);
    await this.documents.delete(documentId);
  }
}
