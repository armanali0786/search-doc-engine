import type { Db } from './pool.js';

export interface DocumentContentRecord {
  documentId: string;
  extractedText: string;
  tokens: string[];
}

interface DocumentContentRow {
  document_id: string;
  extracted_text: string;
  tokens: string[];
}

function toRecord(row: DocumentContentRow): DocumentContentRecord {
  return { documentId: row.document_id, extractedText: row.extracted_text, tokens: row.tokens };
}

export class DocumentContentRepository {
  constructor(private readonly db: Db) {}

  async upsert(documentId: string, extractedText: string, tokens: string[]): Promise<void> {
    await this.db.query(
      `INSERT INTO document_content (document_id, extracted_text, tokens)
       VALUES ($1, $2, $3)
       ON CONFLICT (document_id) DO UPDATE SET extracted_text = $2, tokens = $3`,
      [documentId, extractedText, tokens],
    );
  }

  async findByDocumentId(documentId: string): Promise<DocumentContentRecord | null> {
    const result = await this.db.query<DocumentContentRow>(
      `SELECT * FROM document_content WHERE document_id = $1`,
      [documentId],
    );
    return result.rows[0] ? toRecord(result.rows[0]) : null;
  }

  async listAll(): Promise<DocumentContentRecord[]> {
    const result = await this.db.query<DocumentContentRow>(`SELECT * FROM document_content`);
    return result.rows.map(toRecord);
  }
}
