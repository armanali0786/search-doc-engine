import type { Db } from './pool.js';

export interface SearchHistoryInput {
  userId: string | null;
  query: string;
  tookMs: number;
  resultCount: number;
  cacheHit: boolean;
}

export interface SearchHistoryRecord extends SearchHistoryInput {
  id: string;
  executedAt: string;
}

export class SearchHistoryRepository {
  constructor(private readonly db: Db) {}

  async record(input: SearchHistoryInput): Promise<void> {
    try {
      const tookMsInt = Math.max(0, Math.round(Number(input.tookMs) || 0));
      const countInt = Math.max(0, Math.round(Number(input.resultCount) || 0));
      await this.db.query(
        `INSERT INTO search_history (user_id, query, took_ms, result_count, cache_hit)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          input.userId,
          input.query,
          tookMsInt,
          countInt,
          input.cacheHit,
        ],
      );
    } catch (err) {
      // Telemetry record error non-blocking
    }
  }

  async countInRange(from: Date, to: Date): Promise<number> {
    const result = await this.db.query<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM search_history WHERE executed_at BETWEEN $1 AND $2`,
      [from, to],
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async averageLatencyMs(from: Date, to: Date): Promise<number> {
    const result = await this.db.query<{ avg: string | null }>(
      `SELECT AVG(took_ms)::text as avg FROM search_history WHERE executed_at BETWEEN $1 AND $2`,
      [from, to],
    );
    return Number(result.rows[0]?.avg ?? 0);
  }

  async topQueries(limit: number): Promise<Array<{ query: string; count: number }>> {
    const result = await this.db.query<{ query: string; count: string }>(
      `SELECT query, COUNT(*)::text as count FROM search_history
       GROUP BY query ORDER BY COUNT(*) DESC LIMIT $1`,
      [limit],
    );
    return result.rows.map((row) => ({ query: row.query, count: Number(row.count) }));
  }
}
