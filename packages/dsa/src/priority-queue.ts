import { Heap } from './heap.js';

export interface PriorityItem<T> {
  value: T;
  priority: number;
}

/** Priority queue backed by a min-heap; lower priority number dequeues first. */
export class PriorityQueue<T> {
  private heap = new Heap<PriorityItem<T>>((a, b) => a.priority - b.priority);

  get size(): number {
    return this.heap.size;
  }

  enqueue(value: T, priority: number): void {
    this.heap.push({ value, priority });
  }

  dequeue(): T | undefined {
    return this.heap.pop()?.value;
  }

  peek(): T | undefined {
    return this.heap.peek()?.value;
  }

  isEmpty(): boolean {
    return this.heap.size === 0;
  }
}
