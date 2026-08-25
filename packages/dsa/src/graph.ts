/** Adjacency-list graph over document relationships. Traversals are O(V + E). */
export class Graph<T = string> {
  private adjacency = new Map<T, Set<T>>();

  addNode(node: T): void {
    if (!this.adjacency.has(node)) this.adjacency.set(node, new Set());
  }

  addEdge(a: T, b: T): void {
    this.addNode(a);
    this.addNode(b);
    this.adjacency.get(a)!.add(b);
    this.adjacency.get(b)!.add(a);
  }

  neighbors(node: T): T[] {
    return [...(this.adjacency.get(node) ?? [])];
  }

  hasNode(node: T): boolean {
    return this.adjacency.has(node);
  }

  removeNode(node: T): void {
    const neighbors = this.adjacency.get(node);
    if (!neighbors) return;
    for (const neighbor of neighbors) {
      this.adjacency.get(neighbor)?.delete(node);
    }
    this.adjacency.delete(node);
  }

  get size(): number {
    return this.adjacency.size;
  }

  /** Breadth-first traversal, useful for shallow related-document discovery. */
  bfs(start: T, maxDepth = Infinity): T[] {
    if (!this.adjacency.has(start)) return [];

    const visited = new Set<T>([start]);
    const queue: Array<{ node: T; depth: number }> = [{ node: start, depth: 0 }];
    const order: T[] = [];

    while (queue.length > 0) {
      const { node, depth } = queue.shift()!;
      if (node !== start) order.push(node);
      if (depth >= maxDepth) continue;

      for (const neighbor of this.neighbors(node)) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push({ node: neighbor, depth: depth + 1 });
        }
      }
    }

    return order;
  }

  /** Depth-first traversal, useful for deep relationship exploration. */
  dfs(start: T, maxDepth = Infinity): T[] {
    if (!this.adjacency.has(start)) return [];

    const visited = new Set<T>([start]);
    const order: T[] = [];

    const walk = (node: T, depth: number): void => {
      if (node !== start) order.push(node);
      if (depth >= maxDepth) return;
      for (const neighbor of this.neighbors(node)) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          walk(neighbor, depth + 1);
        }
      }
    };

    walk(start, 0);
    return order;
  }
}
