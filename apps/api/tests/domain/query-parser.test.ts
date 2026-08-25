import { describe, expect, it } from 'vitest';
import { parseQuery } from '../../src/domain/search/query-parser.js';

describe('parseQuery', () => {
  it('treats bare terms as AND by default', () => {
    const parsed = parseQuery('kubernetes scheduler');
    expect(parsed.mustTerms).toEqual(['kubernetes', 'scheduler']);
  });

  it('parses OR groups', () => {
    const parsed = parseQuery('kubernetes OR docker');
    expect(parsed.mustTerms).toEqual([]);
    expect(parsed.shouldTerms).toEqual(['kubernetes', 'docker']);
  });

  it('parses NOT exclusions via keyword and dash prefix', () => {
    const parsed = parseQuery('kubernetes NOT docker -helm');
    expect(parsed.mustTerms).toEqual(['kubernetes']);
    expect(parsed.mustNotTerms).toEqual(['docker', 'helm']);
  });

  it('parses prefix terms', () => {
    const parsed = parseQuery('kube*');
    expect(parsed.prefixTerms).toEqual(['kube']);
  });

  it('parses quoted phrases', () => {
    const parsed = parseQuery('"cluster scheduler" kubernetes');
    expect(parsed.phrases).toEqual(['cluster scheduler']);
    expect(parsed.mustTerms).toEqual(['kubernetes']);
  });

  it('lowercases and strips punctuation from terms', () => {
    const parsed = parseQuery('Kubernetes, Scheduler!');
    expect(parsed.mustTerms).toEqual(['kubernetes', 'scheduler']);
  });
});
