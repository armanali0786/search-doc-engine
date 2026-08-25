import { DoublyLinkedList, DllNode } from './doubly-linked-list.js';
import { HashMap } from './hash-map.js';

interface CacheEntry<K, V> {
  key: K;
  value: V;
  expiresAt: number | null;
}

export interface LruCacheOptions {
  /** Max entries retained before LRU eviction kicks in. */
  capacity: number;
  /** Optional time-to-live in milliseconds, applied per entry. */
  ttlMs?: number;
}

export interface LruCacheStats {
  hits: number;
  misses: number;
  size: number;
  capacity: number;
}

/** HashMap + doubly linked list LRU cache. get/put/evict are O(1) average. */
export class LruCache<K, V> {
  private map = new HashMap<K, DllNode<CacheEntry<K, V>>>();
  private list = new DoublyLinkedList<CacheEntry<K, V>>();
  private readonly capacity: number;
  private readonly ttlMs: number | null;
  private hits = 0;
  private misses = 0;

  constructor(options: LruCacheOptions) {
    if (options.capacity <= 0) throw new Error('LRU cache capacity must be positive');
    this.capacity = options.capacity;
    this.ttlMs = options.ttlMs ?? null;
  }

  get(key: K, now: number = Date.now()): V | undefined {
    const node = this.map.get(key);
    if (!node) {
      this.misses++;
      return undefined;
    }
    if (node.value.expiresAt !== null && node.value.expiresAt <= now) {
      this.evictNode(node);
      this.misses++;
      return undefined;
    }
    this.list.moveToFront(node);
    this.hits++;
    return node.value.value;
  }

  put(key: K, value: V, now: number = Date.now()): void {
    const expiresAt = this.ttlMs !== null ? now + this.ttlMs : null;
    const existing = this.map.get(key);
    if (existing) {
      existing.value.value = value;
      existing.value.expiresAt = expiresAt;
      this.list.moveToFront(existing);
      return;
    }

    const node = this.list.pushFront({ key, value, expiresAt });
    this.map.set(key, node);

    if (this.map.size > this.capacity) {
      const evicted = this.list.popBack();
      if (evicted) this.map.delete(evicted.value.key);
    }
  }

  has(key: K): boolean {
    return this.map.has(key);
  }

  private evictNode(node: DllNode<CacheEntry<K, V>>): void {
    this.list.remove(node);
    this.map.delete(node.value.key);
  }

  clear(): void {
    this.map.clear();
    this.list = new DoublyLinkedList<CacheEntry<K, V>>();
    this.hits = 0;
    this.misses = 0;
  }

  get size(): number {
    return this.map.size;
  }

  stats(): LruCacheStats {
    return { hits: this.hits, misses: this.misses, size: this.size, capacity: this.capacity };
  }
}
