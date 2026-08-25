import { describe, expect, it } from 'vitest';
import { buildSnippet } from '../../src/domain/search/snippet.js';

describe('buildSnippet', () => {
  it('extracts a window around the first matched term', () => {
    const text = 'a'.repeat(200) + ' kubernetes ' + 'b'.repeat(200);
    const snippet = buildSnippet(text, ['kubernetes']);
    expect(snippet).toContain('kubernetes');
    expect(snippet.startsWith('...')).toBe(true);
    expect(snippet.endsWith('...')).toBe(true);
  });

  it('falls back to truncation when no term matches', () => {
    const text = 'x'.repeat(300);
    const snippet = buildSnippet(text, ['missing']);
    expect(snippet.endsWith('...')).toBe(true);
    expect(snippet.length).toBeLessThan(text.length);
  });

  it('returns short text unchanged', () => {
    expect(buildSnippet('hello world', ['hello'])).toBe('hello world');
  });
});
