export type Comparator<T> = (a: T, b: T) => number;

/** Binary heap. push/pop/peek are O(log n); peek is O(1). */
export class Heap<T> {
  private items: T[] = [];
  private readonly compare: Comparator<T>;

  constructor(compare: Comparator<T>) {
    this.compare = compare;
  }

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(value: T): void {
    this.items.push(value);
    this.bubbleUp(this.items.length - 1);
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0]!;
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.bubbleDown(0);
    }
    return top;
  }

  private bubbleUp(index: number): void {
    let i = index;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.compare(this.items[i]!, this.items[parent]!) >= 0) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  private bubbleDown(index: number): void {
    let i = index;
    const n = this.items.length;
    for (;;) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;
      if (left < n && this.compare(this.items[left]!, this.items[smallest]!) < 0) smallest = left;
      if (right < n && this.compare(this.items[right]!, this.items[smallest]!) < 0) smallest = right;
      if (smallest === i) break;
      this.swap(i, smallest);
      i = smallest;
    }
  }

  private swap(i: number, j: number): void {
    const tmp = this.items[i]!;
    this.items[i] = this.items[j]!;
    this.items[j] = tmp;
  }

  toArray(): T[] {
    return [...this.items];
  }
}

export function createMinHeap<T>(compare: Comparator<T>): Heap<T> {
  return new Heap(compare);
}

export function createMaxHeap<T>(compare: Comparator<T>): Heap<T> {
  return new Heap((a, b) => compare(b, a));
}

/**
 * Selects the top K items by score using a min-heap of size K.
 * O(N log K) instead of O(N log N) for a full sort.
 */
export function topK<T>(items: T[], k: number, score: (item: T) => number): T[] {
  if (k <= 0) return [];
  const heap = createMinHeap<T>((a, b) => score(a) - score(b));

  for (const item of items) {
    if (heap.size < k) {
      heap.push(item);
    } else if (score(item) > score(heap.peek()!)) {
      heap.pop();
      heap.push(item);
    }
  }

  return heap.toArray().sort((a, b) => score(b) - score(a));
}
