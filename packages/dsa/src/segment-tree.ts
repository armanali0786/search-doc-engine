export type SegmentAggregator = (a: number, b: number) => number;

/** Range-query segment tree. build is O(n); query/update are O(log n). */
export class SegmentTree {
  private tree: number[];
  private readonly n: number;
  private readonly aggregate: SegmentAggregator;
  private readonly identity: number;

  constructor(values: readonly number[], aggregate: SegmentAggregator, identity: number) {
    this.n = values.length;
    this.aggregate = aggregate;
    this.identity = identity;
    this.tree = new Array(this.n === 0 ? 0 : 4 * this.n).fill(identity);
    if (this.n > 0) this.build(values, 1, 0, this.n - 1);
  }

  static sum(values: readonly number[]): SegmentTree {
    return new SegmentTree(values, (a, b) => a + b, 0);
  }

  static min(values: readonly number[]): SegmentTree {
    return new SegmentTree(values, (a, b) => Math.min(a, b), Infinity);
  }

  static max(values: readonly number[]): SegmentTree {
    return new SegmentTree(values, (a, b) => Math.max(a, b), -Infinity);
  }

  private build(values: readonly number[], node: number, start: number, end: number): void {
    if (start === end) {
      this.tree[node] = values[start]!;
      return;
    }
    const mid = Math.floor((start + end) / 2);
    this.build(values, 2 * node, start, mid);
    this.build(values, 2 * node + 1, mid + 1, end);
    this.tree[node] = this.aggregate(this.tree[2 * node]!, this.tree[2 * node + 1]!);
  }

  update(index: number, value: number): void {
    this.updateNode(1, 0, this.n - 1, index, value);
  }

  private updateNode(node: number, start: number, end: number, index: number, value: number): void {
    if (start === end) {
      this.tree[node] = value;
      return;
    }
    const mid = Math.floor((start + end) / 2);
    if (index <= mid) this.updateNode(2 * node, start, mid, index, value);
    else this.updateNode(2 * node + 1, mid + 1, end, index, value);
    this.tree[node] = this.aggregate(this.tree[2 * node]!, this.tree[2 * node + 1]!);
  }

  /** Inclusive range query over [left, right]. */
  query(left: number, right: number): number {
    if (this.n === 0 || left > right) return this.identity;
    return this.queryNode(1, 0, this.n - 1, left, right);
  }

  private queryNode(node: number, start: number, end: number, left: number, right: number): number {
    if (right < start || end < left) return this.identity;
    if (left <= start && end <= right) return this.tree[node]!;
    const mid = Math.floor((start + end) / 2);
    return this.aggregate(
      this.queryNode(2 * node, start, mid, left, right),
      this.queryNode(2 * node + 1, mid + 1, end, left, right),
    );
  }
}
