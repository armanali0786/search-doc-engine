import { describe, expect, it } from 'vitest';
import { PriorityQueue } from '../src/priority-queue.js';

describe('PriorityQueue', () => {
  it('dequeues items in priority order', () => {
    const queue = new PriorityQueue<string>();
    queue.enqueue('low', 10);
    queue.enqueue('high', 1);
    queue.enqueue('medium', 5);

    expect(queue.dequeue()).toBe('high');
    expect(queue.dequeue()).toBe('medium');
    expect(queue.dequeue()).toBe('low');
  });

  it('reports empty state correctly', () => {
    const queue = new PriorityQueue<string>();
    expect(queue.isEmpty()).toBe(true);
    queue.enqueue('job', 1);
    expect(queue.isEmpty()).toBe(false);
  });
});
