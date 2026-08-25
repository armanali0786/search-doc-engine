interface TrieMeta {
  frequency: number;
  popularity: number;
}

class TrieNode {
  children = new Map<string, TrieNode>();
  isTerminal = false;
  term = '';
  meta: TrieMeta = { frequency: 0, popularity: 0 };
}

export interface TrieSuggestion {
  term: string;
  frequency: number;
  popularity: number;
}

/** Prefix tree for autocomplete. insert/search are O(L); suggest is O(L + K). */
export class Trie {
  private root = new TrieNode();

  insert(term: string, popularity = 0): void {
    let node = this.root;
    for (const char of term) {
      let next = node.children.get(char);
      if (!next) {
        next = new TrieNode();
        node.children.set(char, next);
      }
      node = next;
    }
    node.isTerminal = true;
    node.term = term;
    node.meta.frequency += 1;
    node.meta.popularity = Math.max(node.meta.popularity, popularity);
  }

  has(term: string): boolean {
    const node = this.findNode(term);
    return node?.isTerminal ?? false;
  }

  private findNode(prefix: string): TrieNode | null {
    let node = this.root;
    for (const char of prefix) {
      const next = node.children.get(char);
      if (!next) return null;
      node = next;
    }
    return node;
  }

  /** Returns up to `limit` terms under `prefix`, ranked by popularity then frequency. */
  suggest(prefix: string, limit = 10): TrieSuggestion[] {
    const startNode = this.findNode(prefix);
    if (!startNode) return [];

    const results: TrieSuggestion[] = [];
    const stack: TrieNode[] = [startNode];
    while (stack.length > 0) {
      const node = stack.pop()!;
      if (node.isTerminal) {
        results.push({ term: node.term, frequency: node.meta.frequency, popularity: node.meta.popularity });
      }
      for (const child of node.children.values()) stack.push(child);
    }

    return results
      .sort((a, b) => b.popularity - a.popularity || b.frequency - a.frequency)
      .slice(0, limit);
  }
}
