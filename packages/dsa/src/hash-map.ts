interface Entry<K, V> {
  key: K;
  value: V;
}

const DEFAULT_CAPACITY = 16;
const LOAD_FACTOR = 0.75;

/** Separate-chaining hash map. get/set/delete are O(1) average, O(n) worst case. */
export class HashMap<K, V> {
  private buckets: Array<Array<Entry<K, V>>>;
  private capacity: number;
  private count = 0;

  constructor(initialCapacity: number = DEFAULT_CAPACITY) {
    this.capacity = initialCapacity;
    this.buckets = Array.from({ length: this.capacity }, () => []);
  }

  private hash(key: K): number {
    const str = typeof key === 'string' ? key : JSON.stringify(key);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) | 0;
    }
    return Math.abs(hash) % this.capacity;
  }

  private resizeIfNeeded(): void {
    if (this.count / this.capacity < LOAD_FACTOR) return;
    const oldBuckets = this.buckets;
    this.capacity *= 2;
    this.buckets = Array.from({ length: this.capacity }, () => []);
    this.count = 0;
    for (const bucket of oldBuckets) {
      for (const entry of bucket) {
        this.set(entry.key, entry.value);
      }
    }
  }

  set(key: K, value: V): void {
    const index = this.hash(key);
    const bucket = this.buckets[index]!;
    const existing = bucket.find((entry) => entry.key === key);
    if (existing) {
      existing.value = value;
      return;
    }
    bucket.push({ key, value });
    this.count++;
    this.resizeIfNeeded();
  }

  get(key: K): V | undefined {
    const bucket = this.buckets[this.hash(key)]!;
    return bucket.find((entry) => entry.key === key)?.value;
  }

  has(key: K): boolean {
    const bucket = this.buckets[this.hash(key)]!;
    return bucket.some((entry) => entry.key === key);
  }

  delete(key: K): boolean {
    const bucket = this.buckets[this.hash(key)]!;
    const index = bucket.findIndex((entry) => entry.key === key);
    if (index === -1) return false;
    bucket.splice(index, 1);
    this.count--;
    return true;
  }

  get size(): number {
    return this.count;
  }

  keys(): K[] {
    return this.buckets.flatMap((bucket) => bucket.map((entry) => entry.key));
  }

  values(): V[] {
    return this.buckets.flatMap((bucket) => bucket.map((entry) => entry.value));
  }

  entries(): Array<[K, V]> {
    return this.buckets.flatMap((bucket) => bucket.map((entry): [K, V] => [entry.key, entry.value]));
  }

  clear(): void {
    this.capacity = DEFAULT_CAPACITY;
    this.buckets = Array.from({ length: this.capacity }, () => []);
    this.count = 0;
  }
}
