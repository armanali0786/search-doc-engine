/**
 * Sorted-array set operations over posting lists, used for AND/OR/NOT query filtering.
 * Two-pointer merge is O(n + m); when one list is far larger, binary-search skipping
 * on the larger list keeps the walk closer to O(min(n, m) * log max(n, m)).
 */
const SKIP_SEARCH_RATIO = 8;

/** First index >= `fromIndex` where `sorted[i] >= target`. */
function lowerBoundFrom(sorted: readonly number[], target: number, fromIndex: number): number {
  let lo = fromIndex;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid]! < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function intersect(a: readonly number[], b: readonly number[]): number[] {
  const [small, large] = a.length <= b.length ? [a, b] : [b, a];
  if (small.length === 0) return [];

  const result: number[] = [];

  if (large.length / small.length >= SKIP_SEARCH_RATIO) {
    let cursor = 0;
    for (const value of small) {
      cursor = lowerBoundFrom(large, value, cursor);
      if (large[cursor] === value) result.push(value);
    }
    return result;
  }

  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      result.push(a[i]!);
      i++;
      j++;
    } else if (a[i]! < b[j]!) {
      i++;
    } else {
      j++;
    }
  }
  return result;
}

export function union(a: readonly number[], b: readonly number[]): number[] {
  const result: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      result.push(a[i]!);
      i++;
      j++;
    } else if (a[i]! < b[j]!) {
      result.push(a[i]!);
      i++;
    } else {
      result.push(b[j]!);
      j++;
    }
  }
  while (i < a.length) result.push(a[i++]!);
  while (j < b.length) result.push(b[j++]!);
  return result;
}

/** Values in `a` that are not present in `b` (NOT query). */
export function difference(a: readonly number[], b: readonly number[]): number[] {
  const excluded = new Set(b);
  return a.filter((value) => !excluded.has(value));
}
