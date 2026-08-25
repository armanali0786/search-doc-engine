import type { Db } from './pool.js';

export interface DocumentRelationRecord {
  documentId: string;
  relatedDocumentId: string;
  relationship: string;
}

export class DocumentRelationsRepository {
  constructor(private readonly db: Db) {}

  async link(documentId: string, relatedDocumentId: string, relationship: string): Promise<void> {
    await this.db.query(
      `INSERT INTO document_relations (document_id, related_document_id, relationship)
       VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
      [documentId, relatedDocumentId, relationship],
    );
  }

  async listAll(): Promise<DocumentRelationRecord[]> {
    const result = await this.db.query<{
      document_id: string;
      related_document_id: string;
      relationship: string;
    }>(`SELECT * FROM document_relations`);
    return result.rows.map((row) => ({
      documentId: row.document_id,
      relatedDocumentId: row.related_document_id,
      relationship: row.relationship,
    }));
  }
}
