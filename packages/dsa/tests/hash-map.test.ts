import { describe, expect, it } from 'vitest';
import { HashMap } from '../src/hash-map.js';

describe('HashMap', () => {
  it('sets and gets values', () => {
    const map = new HashMap<string, number>();
    map.set('a', 1);
    map.set('b', 2);
    expect(map.get('a')).toBe(1);
    expect(map.get('b')).toBe(2);
    expect(map.get('c')).toBeUndefined();
  });

  it('overwrites existing keys', () => {
    const map = new HashMap<string, number>();
    map.set('a', 1);
    map.set('a', 2);
    expect(map.get('a')).toBe(2);
    expect(map.size).toBe(1);
  });

  it('deletes keys', () => {
    const map = new HashMap<string, number>();
    map.set('a', 1);
    expect(map.delete('a')).toBe(true);
    expect(map.has('a')).toBe(false);
    expect(map.delete('missing')).toBe(false);
  });

  it('resizes and keeps all entries under load', () => {
    const map = new HashMap<string, number>(4);
    for (let i = 0; i < 1000; i++) map.set(`key-${i}`, i);
    expect(map.size).toBe(1000);
    for (let i = 0; i < 1000; i++) expect(map.get(`key-${i}`)).toBe(i);
  });

  it('handles empty map operations', () => {
    const map = new HashMap<string, number>();
    expect(map.size).toBe(0);
    expect(map.keys()).toEqual([]);
    expect(map.values()).toEqual([]);
  });
});
