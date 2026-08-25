import { describe, expect, it } from 'vitest';
import { SearchIndex, type IndexedDocumentMeta } from '../../src/domain/indexing/search-index.js';

function meta(overrides: Partial<IndexedDocumentMeta>): IndexedDocumentMeta {
  return {
    id: 'doc-1',
    filename: 'doc.txt',
    contentType: 'text/plain',
    size: 100,
    createdAtMs: Date.now(),
    extractedText: 'kubernetes scheduler optimizes cluster resources',
    tokenCount: 5,
    ...overrides,
  };
}

describe('SearchIndex', () => {
  it('indexes a document and supports lookup by uuid', () => {
    const index = new SearchIndex();
    index.addDocument(meta({}), ['kubernetes', 'scheduler', 'cluster']);

    expect(index.documentCount).toBe(1);
    expect(index.getByUuid('doc-1')?.filename).toBe('doc.txt');
    expect(index.postingList('kubernetes')).toEqual([1]);
  });

  it('supports autocomplete suggestions', () => {
    const index = new SearchIndex();
    index.addDocument(meta({ id: 'doc-1' }), ['kubernetes']);
    index.addDocument(meta({ id: 'doc-2' }), ['kubectl']);

    const suggestions = index.suggest('kub', 10).map((s) => s.term);
    expect(suggestions).toEqual(expect.arrayContaining(['kubernetes', 'kubectl']));
  });

  it('links related documents via shared keywords', () => {
    const index = new SearchIndex();
    index.addDocument(meta({ id: 'doc-1' }), ['kubernetes', 'scheduler']);
    index.addDocument(meta({ id: 'doc-2' }), ['kubernetes', 'networking']);

    const related = index.related('doc-1', 10);
    expect(related.map((r) => r.documentId)).toContain('doc-2');
  });

  it('removes a document from postings and the graph', () => {
    const index = new SearchIndex();
    index.addDocument(meta({ id: 'doc-1' }), ['kubernetes']);
    index.addDocument(meta({ id: 'doc-2' }), ['kubernetes']);

    index.removeDocument('doc-1');

    expect(index.getByUuid('doc-1')).toBeUndefined();
    expect(index.postingList('kubernetes')).toEqual([2]);
    expect(index.related('doc-2', 10)).toEqual([]);
  });

  it('tracks popularity via recorded hits', () => {
    const index = new SearchIndex();
    index.addDocument(meta({ id: 'doc-1' }), ['kubernetes']);
    index.recordHit('doc-1');
    index.recordHit('doc-1');

    const internalId = index.toInternalId('doc-1')!;
    expect(index.popularity(internalId)).toBe(2);
  });
});
