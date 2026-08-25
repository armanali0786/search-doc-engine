import { describe, expect, it } from 'vitest';
import { Heap, createMaxHeap, createMinHeap, topK } from '../src/heap.js';

describe('Heap', () => {
  it('pops in ascending order for a min-heap', () => {
    const heap = createMinHeap<number>((a, b) => a - b);
    [5, 3, 8, 1, 9, 2].forEach((v) => heap.push(v));
    const popped: number[] = [];
    while (heap.size > 0) popped.push(heap.pop()!);
    expect(popped).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('pops in descending order for a max-heap', () => {
    const heap = createMaxHeap<number>((a, b) => a - b);
    [5, 3, 8, 1, 9, 2].forEach((v) => heap.push(v));
    const popped: number[] = [];
    while (heap.size > 0) popped.push(heap.pop()!);
    expect(popped).toEqual([9, 8, 5, 3, 2, 1]);
  });

  it('returns undefined when popping empty heap', () => {
    const heap = new Heap<number>((a, b) => a - b);
    expect(heap.pop()).toBeUndefined();
    expect(heap.peek()).toBeUndefined();
  });
});

describe('topK', () => {
  it('returns the k highest scored items, descending', () => {
    const items = [1, 9, 4, 7, 2, 8, 3];
    const result = topK(items, 3, (n) => n);
    expect(result).toEqual([9, 8, 7]);
  });

  it('returns all items when k exceeds length', () => {
    const result = topK([3, 1, 2], 10, (n) => n);
    expect(result).toEqual([3, 2, 1]);
  });

  it('returns empty array for k <= 0', () => {
    expect(topK([1, 2, 3], 0, (n) => n)).toEqual([]);
  });
});
