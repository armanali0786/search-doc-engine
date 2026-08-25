import { SegmentTree } from '@doc-engine/dsa';

const BUCKET_MS = 60_000;
const WINDOW_BUCKETS = 24 * 60;

/**
 * Rolling 24h search-volume counter, minute-bucketed, backed by a segment tree
 * for O(log n) range queries. This is a live in-memory view; Postgres remains
 * the durable source of truth for historical analytics.
 */
export class SearchAnalytics {
  private counts: number[] = new Array(WINDOW_BUCKETS).fill(0);
  private tree = SegmentTree.sum(this.counts);
  private windowStartBucket = 0;

  private bucketIndex(timestampMs: number): number {
    return Math.floor(timestampMs / BUCKET_MS) % WINDOW_BUCKETS;
  }

  private highestTimestamp = 0;

  recordSearch(timestampMs: number = Date.now()): void {
    const index = this.bucketIndex(timestampMs);
    this.counts[index] = (this.counts[index] ?? 0) + 1;
    this.tree.update(index, this.counts[index]!);
    if (timestampMs >= this.highestTimestamp) {
      this.highestTimestamp = timestampMs;
      this.windowStartBucket = index;
    }
  }

  /** Approximate count of searches in [fromMs, toMs], bounded by the 24h rolling window. */
  rangeCount(fromMs: number, toMs: number): number {
    const spanMinutes = Math.min(WINDOW_BUCKETS, Math.ceil((toMs - fromMs) / BUCKET_MS));
    if (spanMinutes <= 0) return 0;

    const endBucket = this.windowStartBucket;
    const startBucket = (endBucket - spanMinutes + 1 + WINDOW_BUCKETS * 2) % WINDOW_BUCKETS;

    if (startBucket <= endBucket) {
      return this.tree.query(startBucket, endBucket);
    }
    return this.tree.query(startBucket, WINDOW_BUCKETS - 1) + this.tree.query(0, endBucket);
  }

  last(minutes: number): number {
    const now = Date.now();
    return this.rangeCount(now - minutes * BUCKET_MS, now);
  }
}
