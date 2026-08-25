import { describe, expect, it } from 'vitest';
import { Trie } from '../src/trie.js';

describe('Trie', () => {
  it('finds inserted terms', () => {
    const trie = new Trie();
    trie.insert('kubernetes');
    expect(trie.has('kubernetes')).toBe(true);
    expect(trie.has('kube')).toBe(false);
  });

  it('suggests terms by prefix', () => {
    const trie = new Trie();
    trie.insert('kubernetes', 10);
    trie.insert('kubernetes scheduler', 5);
    trie.insert('kubectl', 8);
    trie.insert('docker', 20);

    const suggestions = trie.suggest('kube').map((s) => s.term);
    expect(suggestions).toContain('kubernetes');
    expect(suggestions).toContain('kubernetes scheduler');
    expect(suggestions).toContain('kubectl');
    expect(suggestions).not.toContain('docker');
  });

  it('ranks suggestions by popularity', () => {
    const trie = new Trie();
    trie.insert('kubectl', 1);
    trie.insert('kubernetes', 99);

    const suggestions = trie.suggest('kub');
    expect(suggestions[0]?.term).toBe('kubernetes');
  });

  it('returns empty array for unknown prefix', () => {
    const trie = new Trie();
    trie.insert('kubernetes');
    expect(trie.suggest('xyz')).toEqual([]);
  });

  it('respects the limit parameter', () => {
    const trie = new Trie();
    for (let i = 0; i < 20; i++) trie.insert(`term${i}`, i);
    expect(trie.suggest('term', 5)).toHaveLength(5);
  });
});
