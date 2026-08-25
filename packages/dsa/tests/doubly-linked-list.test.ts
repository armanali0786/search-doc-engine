import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../src/doubly-linked-list.js';

describe('DoublyLinkedList', () => {
  it('pushes to front and preserves order', () => {
    const list = new DoublyLinkedList<number>();
    list.pushFront(1);
    list.pushFront(2);
    list.pushFront(3);
    expect(list.toArray()).toEqual([3, 2, 1]);
  });

  it('removes a node from the middle', () => {
    const list = new DoublyLinkedList<number>();
    list.pushFront(1);
    const middle = list.pushFront(2);
    list.pushFront(3);
    list.remove(middle);
    expect(list.toArray()).toEqual([3, 1]);
  });

  it('moves a node to the front', () => {
    const list = new DoublyLinkedList<number>();
    list.pushFront(1);
    const middle = list.pushFront(2);
    list.pushFront(3);
    list.moveToFront(middle);
    expect(list.toArray()).toEqual([2, 3, 1]);
  });

  it('pops from the back', () => {
    const list = new DoublyLinkedList<number>();
    list.pushFront(1);
    list.pushFront(2);
    expect(list.popBack()?.value).toBe(1);
    expect(list.toArray()).toEqual([2]);
  });

  it('returns null when popping an empty list', () => {
    const list = new DoublyLinkedList<number>();
    expect(list.popBack()).toBeNull();
  });
});
