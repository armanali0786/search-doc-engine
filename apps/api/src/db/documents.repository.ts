import type { DocumentStatus } from '@doc-engine/shared';
import type { Db } from './pool.js';

export interface DocumentRecord {
  id: string;
  ownerId: string;
  filename: string;
  contentType: string;
  size: number;
  category: string | null;
  status: DocumentStatus;
  checksum: string;
  storageKey: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

interface DocumentRow {
  id: string;
  owner_id: string;
  filename: string;
  content_type: string;
  size: string;
  category: string | null;
  status: DocumentStatus;
  checksum: string;
  storage_key: string;
  version: number;
  created_at: string;
  updated_at: string;
}

function toDocument(row: DocumentRow): DocumentRecord {
  return {
    id: row.id,
    ownerId: row.owner_id,
    filename: row.filename,
    contentType: row.content_type,
    size: Number(row.size),
    category: row.category,
    status: row.status,
    checksum: row.checksum,
    storageKey: row.storage_key,
    version: row.version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface CreateDocumentInput {
  ownerId: string;
  filename: string;
  contentType: string;
  size: number;
  category?: string | undefined;
  checksum: string;
  storageKey: string;
}

export class DocumentsRepository {
  constructor(private readonly db: Db) {}

  async create(input: CreateDocumentInput): Promise<DocumentRecord> {
    const result = await this.db.query<DocumentRow>(
      `INSERT INTO documents (owner_id, filename, content_type, size, category, checksum, storage_key, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'INDEXING')
       RETURNING *`,
      [
        input.ownerId,
        input.filename,
        input.contentType,
        input.size,
        input.category ?? null,
        input.checksum,
        input.storageKey,
      ],
    );
    return toDocument(result.rows[0]!);
  }

  async updateStatus(id: string, status: DocumentStatus): Promise<void> {
    await this.db.query(`UPDATE documents SET status = $2, updated_at = now() WHERE id = $1`, [
      id,
      status,
    ]);
  }

  async findById(id: string): Promise<DocumentRecord | null> {
    const result = await this.db.query<DocumentRow>(`SELECT * FROM documents WHERE id = $1`, [id]);
    return result.rows[0] ? toDocument(result.rows[0]) : null;
  }

  async delete(id: string): Promise<void> {
    await this.db.query(`DELETE FROM documents WHERE id = $1`, [id]);
  }

  async listReady(): Promise<DocumentRecord[]> {
    const result = await this.db.query<DocumentRow>(
      `SELECT * FROM documents WHERE status = 'READY' ORDER BY created_at ASC`,
    );
    return result.rows.map(toDocument);
  }

  async listAll(ownerId?: string): Promise<DocumentRecord[]> {
    if (ownerId) {
      const result = await this.db.query<DocumentRow>(
        `SELECT * FROM documents WHERE owner_id = $1 ORDER BY created_at DESC`,
        [ownerId],
      );
      return result.rows.map(toDocument);
    }
    const result = await this.db.query<DocumentRow>(
      `SELECT * FROM documents ORDER BY created_at DESC`,
    );
    return result.rows.map(toDocument);
  }

  async countByStatus(status: DocumentStatus): Promise<number> {
    const result = await this.db.query<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM documents WHERE status = $1`,
      [status],
    );
    return Number(result.rows[0]?.count ?? 0);
  }
}
