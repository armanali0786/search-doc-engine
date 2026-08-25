import { describe, expect, it } from 'vitest';
import { QueryCache } from '../../src/domain/cache/query-cache.js';

describe('QueryCache', () => {
  it('caches and retrieves results for identical queries', () => {
    const cache = new QueryCache({ capacity: 10, ttlMs: 60_000 });
    cache.set('kubernetes', 10, { results: [], total: 0 });

    expect(cache.get('kubernetes', 10)).toEqual({ results: [], total: 0 });
    expect(cache.get('kubernetes', 5)).toBeUndefined();
  });

  it('is case-insensitive and trims whitespace', () => {
    const cache = new QueryCache({ capacity: 10, ttlMs: 60_000 });
    cache.set('Kubernetes', 10, { results: [], total: 1 });
    expect(cache.get(' kubernetes ', 10)).toEqual({ results: [], total: 1 });
  });

  it('tracks hit/miss stats', () => {
    const cache = new QueryCache({ capacity: 10, ttlMs: 60_000 });
    cache.set('kubernetes', 10, { results: [], total: 0 });
    cache.get('kubernetes', 10);
    cache.get('missing', 10);

    const stats = cache.stats();
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
  });
});
