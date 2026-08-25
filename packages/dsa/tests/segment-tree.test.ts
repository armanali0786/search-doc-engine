import { describe, expect, it } from 'vitest';
import { SegmentTree } from '../src/segment-tree.js';

describe('SegmentTree', () => {
  it('computes range sum', () => {
    const tree = SegmentTree.sum([1, 2, 3, 4, 5]);
    expect(tree.query(0, 4)).toBe(15);
    expect(tree.query(1, 3)).toBe(9);
  });

  it('computes range min and max', () => {
    const values = [5, 1, 4, 2, 8];
    expect(SegmentTree.min(values).query(0, 4)).toBe(1);
    expect(SegmentTree.max(values).query(0, 4)).toBe(8);
  });

  it('reflects updates in subsequent queries', () => {
    const tree = SegmentTree.sum([1, 2, 3]);
    tree.update(1, 10);
    expect(tree.query(0, 2)).toBe(14);
  });

  it('handles empty input', () => {
    const tree = SegmentTree.sum([]);
    expect(tree.query(0, 0)).toBe(0);
  });
});
