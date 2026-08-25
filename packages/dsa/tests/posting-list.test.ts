import { describe, expect, it } from 'vitest';
import { difference, intersect, union } from '../src/posting-list.js';

describe('posting-list set operations', () => {
  it('intersects two sorted lists', () => {
    expect(intersect([1, 5, 8, 20], [1, 5, 10, 20])).toEqual([1, 5, 20]);
  });

  it('intersects with a large size ratio using binary-search skipping', () => {
    const small = [10, 500, 999];
    const large = Array.from({ length: 2000 }, (_, i) => i);
    expect(intersect(small, large)).toEqual([10, 500, 999]);
  });

  it('returns empty intersection when no overlap', () => {
    expect(intersect([1, 2, 3], [4, 5, 6])).toEqual([]);
  });

  it('unions two sorted lists without duplicates', () => {
    expect(union([1, 3, 5], [2, 3, 6])).toEqual([1, 2, 3, 5, 6]);
  });

  it('computes difference (NOT query)', () => {
    expect(difference([1, 2, 3, 4], [2, 4])).toEqual([1, 3]);
  });
});
