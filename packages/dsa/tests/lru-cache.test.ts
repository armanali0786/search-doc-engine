import { describe, expect, it } from 'vitest';
import { LruCache } from '../src/lru-cache.js';

describe('LruCache', () => {
  it('stores and retrieves values', () => {
    const cache = new LruCache<string, number>({ capacity: 2 });
    cache.put('a', 1);
    expect(cache.get('a')).toBe(1);
  });

  it('evicts the least recently used entry when over capacity', () => {
    const cache = new LruCache<string, number>({ capacity: 2 });
    cache.put('a', 1);
    cache.put('b', 2);
    cache.get('a');
    cache.put('c', 3);

    expect(cache.has('a')).toBe(true);
    expect(cache.has('b')).toBe(false);
    expect(cache.has('c')).toBe(true);
  });

  it('tracks hit and miss stats', () => {
    const cache = new LruCache<string, number>({ capacity: 2 });
    cache.put('a', 1);
    cache.get('a');
    cache.get('missing');

    const stats = cache.stats();
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
  });

  it('expires entries after ttl', () => {
    const cache = new LruCache<string, number>({ capacity: 2, ttlMs: 100 });
    const start = 1_000_000;
    cache.put('a', 1, start);
    expect(cache.get('a', start + 50)).toBe(1);
    expect(cache.get('a', start + 150)).toBeUndefined();
  });

  it('throws for non-positive capacity', () => {
    expect(() => new LruCache({ capacity: 0 })).toThrow();
  });
});
