import { describe, expect, it } from 'vitest';
import { tokenize } from '../../src/domain/text/normalizer.js';

describe('tokenize', () => {
  it('lowercases and strips punctuation', () => {
    expect(tokenize('Kubernetes Scheduler optimizes cluster resources.')).toEqual([
      'kubernetes',
      'scheduler',
      'optimizes',
      'cluster',
      'resources',
    ]);
  });

  it('collapses repeated whitespace', () => {
    expect(tokenize('hello    world')).toEqual(['hello', 'world']);
  });

  it('optionally removes stop words', () => {
    expect(tokenize('the quick fox is fast', { removeStopWords: true })).toEqual([
      'quick',
      'fox',
      'fast',
    ]);
  });

  it('returns an empty array for empty input', () => {
    expect(tokenize('')).toEqual([]);
  });
});
