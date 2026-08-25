import { describe, expect, it } from 'vitest';
import { mergeSort } from '../src/sorting.js';

describe('mergeSort', () => {
  it('sorts numbers ascending', () => {
    expect(mergeSort([5, 3, 8, 1, 9], (a, b) => a - b)).toEqual([1, 3, 5, 8, 9]);
  });

  it('is stable for equal keys', () => {
    const items = [
      { key: 1, tag: 'a' },
      { key: 1, tag: 'b' },
      { key: 0, tag: 'c' },
    ];
    const sorted = mergeSort(items, (a, b) => a.key - b.key);
    expect(sorted.map((i) => i.tag)).toEqual(['c', 'a', 'b']);
  });

  it('handles empty and single-element arrays', () => {
    expect(mergeSort([], (a: number, b: number) => a - b)).toEqual([]);
    expect(mergeSort([1], (a, b) => a - b)).toEqual([1]);
  });
});
