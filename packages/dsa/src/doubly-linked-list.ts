export class DllNode<T> {
  value: T;
  prev: DllNode<T> | null = null;
  next: DllNode<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

/** Doubly linked list with O(1) insert/remove at known node references. */
export class DoublyLinkedList<T> {
  head: DllNode<T> | null = null;
  tail: DllNode<T> | null = null;
  private length = 0;

  get size(): number {
    return this.length;
  }

  pushFront(value: T): DllNode<T> {
    const node = new DllNode(value);
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }
    this.length++;
    return node;
  }

  remove(node: DllNode<T>): void {
    if (node.prev) node.prev.next = node.next;
    else this.head = node.next;

    if (node.next) node.next.prev = node.prev;
    else this.tail = node.prev;

    node.prev = null;
    node.next = null;
    this.length--;
  }

  moveToFront(node: DllNode<T>): void {
    if (this.head === node) return;
    this.remove(node);
    if (!this.head) {
      this.head = node;
      this.tail = node;
      this.length++;
      return;
    }
    node.next = this.head;
    this.head.prev = node;
    this.head = node;
    this.length++;
  }

  popBack(): DllNode<T> | null {
    if (!this.tail) return null;
    const node = this.tail;
    this.remove(node);
    return node;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;
    while (current) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}
