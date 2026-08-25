import { HashMap } from '@doc-engine/dsa';

/**
 * Maps external document UUIDs to compact internal integer ids.
 * Posting lists and the document graph operate on these integers so the DSA
 * layer (binary search, sorted-array set operations) stays numeric and pure.
 */
export class IdRegistry {
  private uuidToInternal = new HashMap<string, number>();
  private internalToUuid = new HashMap<number, string>();
  private nextId = 1;

  register(uuid: string): number {
    const existing = this.uuidToInternal.get(uuid);
    if (existing !== undefined) return existing;

    const id = this.nextId++;
    this.uuidToInternal.set(uuid, id);
    this.internalToUuid.set(id, uuid);
    return id;
  }

  toInternal(uuid: string): number | undefined {
    return this.uuidToInternal.get(uuid);
  }

  toUuid(id: number): string | undefined {
    return this.internalToUuid.get(id);
  }

  remove(uuid: string): void {
    const id = this.uuidToInternal.get(uuid);
    if (id === undefined) return;
    this.uuidToInternal.delete(uuid);
    this.internalToUuid.delete(id);
  }
}
