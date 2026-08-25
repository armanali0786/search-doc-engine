import { describe, expect, it } from 'vitest';
import { binarySearch, lowerBound, upperBound } from '../src/binary-search.js';

describe('binarySearch', () => {
  const sorted = [1, 3, 5, 7, 9, 11];

  it('finds an existing value', () => {
    expect(binarySearch(sorted, 7)).toBe(3);
  });

  it('returns -1 for a missing value', () => {
    expect(binarySearch(sorted, 4)).toBe(-1);
  });

  it('handles empty arrays', () => {
    expect(binarySearch([], 1)).toBe(-1);
  });
});

describe('lowerBound / upperBound', () => {
  const sorted = [1, 3, 3, 3, 5];

  it('lowerBound finds first index >= target', () => {
    expect(lowerBound(sorted, 3)).toBe(1);
  });

  it('upperBound finds first index > target', () => {
    expect(upperBound(sorted, 3)).toBe(4);
  });
});
