import { Graph } from '@doc-engine/dsa';

export type RelationshipType = 'shared_keywords' | 'reference' | 'link' | 'category' | 'project';

export interface RelatedEntry {
  documentId: string;
  relationship: RelationshipType;
}

function edgeKey(a: string, b: string): string {
  return [a, b].sort().join('|');
}

/** Adjacency-list graph over document relationships. Related-document lookup is BFS-driven. */
export class DocumentGraph {
  private graph = new Graph<string>();
  private relationships = new Map<string, Set<RelationshipType>>();

  addRelation(a: string, b: string, relationship: RelationshipType): void {
    if (a === b) return;
    this.graph.addEdge(a, b);
    const key = edgeKey(a, b);
    const set = this.relationships.get(key) ?? new Set<RelationshipType>();
    set.add(relationship);
    this.relationships.set(key, set);
  }

  removeDocument(id: string): void {
    for (const neighbor of this.graph.neighbors(id)) {
      this.relationships.delete(edgeKey(id, neighbor));
    }
    this.graph.removeNode(id);
  }

  /** Direct relations (depth 1) ranked by nothing in particular beyond insertion order. */
  related(id: string, limit = 10): RelatedEntry[] {
    const neighborIds = this.graph.bfs(id, 1);
    return neighborIds.slice(0, limit).map((documentId) => {
      const relations = this.relationships.get(edgeKey(id, documentId));
      const relationship = relations ? [...relations][0]! : 'shared_keywords';
      return { documentId, relationship };
    });
  }

  /** Deeper exploration via DFS, useful for transitive relationship discovery. */
  relatedDeep(id: string, maxDepth = 3, limit = 20): string[] {
    return this.graph.dfs(id, maxDepth).slice(0, limit);
  }
}
