import { PriorityQueue } from '@doc-engine/dsa';
import type { DocumentContentRepository } from '../db/document-content.repository.js';
import type { DocumentRelationsRepository } from '../db/document-relations.repository.js';
import type { DocumentRecord, DocumentsRepository } from '../db/documents.repository.js';
import { extractText } from '../domain/parsing/parser.js';
import { tokenize } from '../domain/text/normalizer.js';
import type { IndexedDocumentMeta } from '../domain/indexing/search-index.js';
import { SearchIndex } from '../domain/indexing/search-index.js';
import type { RelationshipType } from '../domain/graph/document-graph.js';
import type { Logger } from '../lib/logger.js';
import type { ObjectStorage } from '../storage/object-storage.js';

interface IndexingJob {
  documentId: string;
}

export class IndexingService {
  private queue = new PriorityQueue<IndexingJob>();
  private draining = false;

  constructor(
    private readonly searchIndex: SearchIndex,
    private readonly documents: DocumentsRepository,
    private readonly documentContent: DocumentContentRepository,
    private readonly documentRelations: DocumentRelationsRepository,
    private readonly storage: ObjectStorage,
    private readonly logger: Logger,
  ) {}

  /** Higher priority (lower number) indexes first; default is normal priority. */
  enqueue(documentId: string, priority = 5): void {
    this.queue.enqueue({ documentId }, priority);
    void this.drain();
  }

  private async drain(): Promise<void> {
    if (this.draining) return;
    this.draining = true;
    try {
      while (!this.queue.isEmpty()) {
        const job = this.queue.dequeue();
        if (job) await this.indexDocument(job.documentId);
      }
    } finally {
      this.draining = false;
    }
  }

  private async indexDocument(documentId: string): Promise<void> {
    const record = await this.documents.findById(documentId);
    if (!record) return;

    try {
      const buffer = await this.storage.get(record.storageKey);
      const extractedText = await extractText(buffer, record.contentType);
      const bodyTokens = tokenize(extractedText, { removeStopWords: true });

      const filenameTokens = tokenize(record.filename.replace(/[._\-]/g, ' '), { removeStopWords: false });
      const categoryTokens = record.category ? tokenize(record.category, { removeStopWords: false }) : [];
      const tokens = Array.from(new Set([...filenameTokens, ...categoryTokens, ...bodyTokens]));

      await this.documentContent.upsert(documentId, extractedText, tokens);
      this.addToIndex(record, extractedText, tokens);
      await this.documents.updateStatus(documentId, 'READY');
    } catch (error) {
      this.logger.error({ err: error, documentId }, 'Indexing failed');
      await this.documents.updateStatus(documentId, 'FAILED');
    }
  }

  private addToIndex(record: DocumentRecord, extractedText: string, tokens: string[]): void {
    const meta: IndexedDocumentMeta = {
      id: record.id,
      filename: record.filename,
      category: record.category ?? undefined,
      contentType: record.contentType,
      size: record.size,
      createdAtMs: new Date(record.createdAt).getTime(),
      extractedText,
      tokenCount: tokens.length,
    };
    this.searchIndex.addDocument(meta, tokens);
  }

  /** Rebuilds the in-memory index from durable storage. Called once at startup. */
  async rebuildFromDatabase(): Promise<void> {
    const readyDocuments = await this.documents.listReady();
    for (const record of readyDocuments) {
      const content = await this.documentContent.findByDocumentId(record.id);
      if (!content) continue;

      const filenameTokens = tokenize(record.filename.replace(/[._\-]/g, ' '), { removeStopWords: false });
      const categoryTokens = record.category ? tokenize(record.category, { removeStopWords: false }) : [];
      const tokens = Array.from(new Set([...filenameTokens, ...categoryTokens, ...content.tokens]));

      this.addToIndex(record, content.extractedText, tokens);
    }

    const relations = await this.documentRelations.listAll();
    for (const relation of relations) {
      this.searchIndex.addExplicitRelation(
        relation.documentId,
        relation.relatedDocumentId,
        relation.relationship as RelationshipType,
      );
    }

    this.logger.info(
      { documents: this.searchIndex.documentCount, vocabulary: this.searchIndex.vocabularySize },
      'Search index rebuilt from database',
    );
  }
}
