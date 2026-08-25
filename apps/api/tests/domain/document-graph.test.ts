import { describe, expect, it } from 'vitest';
import { DocumentGraph } from '../../src/domain/graph/document-graph.js';

describe('DocumentGraph', () => {
  it('returns direct relations with the recorded relationship type', () => {
    const graph = new DocumentGraph();
    graph.addRelation('doc-1', 'doc-2', 'reference');

    const related = graph.related('doc-1');
    expect(related).toEqual([{ documentId: 'doc-2', relationship: 'reference' }]);
  });

  it('removes a document and its edges', () => {
    const graph = new DocumentGraph();
    graph.addRelation('doc-1', 'doc-2', 'category');
    graph.removeDocument('doc-1');

    expect(graph.related('doc-1')).toEqual([]);
    expect(graph.related('doc-2')).toEqual([]);
  });

  it('does not self-link a document', () => {
    const graph = new DocumentGraph();
    graph.addRelation('doc-1', 'doc-1', 'reference');
    expect(graph.related('doc-1')).toEqual([]);
  });
});
