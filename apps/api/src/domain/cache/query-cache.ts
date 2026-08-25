import { LruCache } from '@doc-engine/dsa';
import type { SearchResult } from '@doc-engine/shared';

export interface CachedSearch {
  results: SearchResult[];
  total: number;
}

export interface QueryCacheOptions {
  capacity: number;
  ttlMs: number;
}

function cacheKey(query: string, limit: number, fileType?: string, category?: string): string {
  return JSON.stringify({ q: query.trim().toLowerCase(), limit, fileType, category });
}

/** LRU-backed cache for repeated search queries. */
export class QueryCache {
  private cache: LruCache<string, CachedSearch>;

  constructor(options: QueryCacheOptions) {
    this.cache = new LruCache({ capacity: options.capacity, ttlMs: options.ttlMs });
  }

  get(query: string, limit: number, fileType?: string, category?: string): CachedSearch | undefined {
    return this.cache.get(cacheKey(query, limit, fileType, category));
  }

  set(
    query: string,
    limit: number,
    value: CachedSearch,
    fileType?: string,
    category?: string,
  ): void {
    this.cache.put(cacheKey(query, limit, fileType, category), value);
  }

  stats() {
    return this.cache.stats();
  }
}
