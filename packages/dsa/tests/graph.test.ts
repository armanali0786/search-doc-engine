import { describe, expect, it } from 'vitest';
import { Graph } from '../src/graph.js';

describe('Graph', () => {
  it('finds neighbors via bfs', () => {
    const graph = new Graph<string>();
    graph.addEdge('doc1', 'doc2');
    graph.addEdge('doc1', 'doc3');
    graph.addEdge('doc2', 'doc4');

    const related = graph.bfs('doc1');
    expect(related).toEqual(expect.arrayContaining(['doc2', 'doc3', 'doc4']));
    expect(related).not.toContain('doc1');
  });

  it('respects max depth in bfs', () => {
    const graph = new Graph<string>();
    graph.addEdge('doc1', 'doc2');
    graph.addEdge('doc2', 'doc3');

    expect(graph.bfs('doc1', 1)).toEqual(['doc2']);
  });

  it('finds neighbors via dfs', () => {
    const graph = new Graph<string>();
    graph.addEdge('doc1', 'doc2');
    graph.addEdge('doc2', 'doc3');

    const related = graph.dfs('doc1');
    expect(related).toEqual(expect.arrayContaining(['doc2', 'doc3']));
  });

  it('returns empty array for unknown node', () => {
    const graph = new Graph<string>();
    graph.addNode('doc1');
    expect(graph.bfs('missing')).toEqual([]);
  });

  it('removes a node and its edges', () => {
    const graph = new Graph<string>();
    graph.addEdge('doc1', 'doc2');
    graph.addEdge('doc2', 'doc3');

    graph.removeNode('doc2');

    expect(graph.hasNode('doc2')).toBe(false);
    expect(graph.neighbors('doc1')).toEqual([]);
    expect(graph.neighbors('doc3')).toEqual([]);
  });
});
