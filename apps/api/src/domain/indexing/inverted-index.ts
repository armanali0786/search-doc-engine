import { HashMap, lowerBound } from '@doc-engine/dsa';

/** Term -> sorted posting list of internal document ids, plus per-term-per-doc frequency. */
export class InvertedIndex {
  private postings = new HashMap<string, number[]>();
  private frequencies = new HashMap<string, HashMap<number, number>>();

  private insertSorted(list: number[], id: number): void {
    const index = lowerBound(list, id);
    if (list[index] === id) return;
    list.splice(index, 0, id);
  }

  addDocument(docId: number, tokens: string[]): void {
    const termCounts = new Map<string, number>();
    for (const token of tokens) {
      termCounts.set(token, (termCounts.get(token) ?? 0) + 1);
    }

    for (const [term, count] of termCounts) {
      let list = this.postings.get(term);
      if (!list) {
        list = [];
        this.postings.set(term, list);
      }
      this.insertSorted(list, docId);

      let docFrequencies = this.frequencies.get(term);
      if (!docFrequencies) {
        docFrequencies = new HashMap<number, number>();
        this.frequencies.set(term, docFrequencies);
      }
      docFrequencies.set(docId, count);
    }
  }

  removeDocument(docId: number, tokens: string[]): void {
    const uniqueTerms = new Set(tokens);
    for (const term of uniqueTerms) {
      const list = this.postings.get(term);
      if (list) {
        const index = lowerBound(list, docId);
        if (list[index] === docId) list.splice(index, 1);
        if (list.length === 0) this.postings.delete(term);
      }
      this.frequencies.get(term)?.delete(docId);
    }
  }

  postingList(term: string): number[] {
    return this.postings.get(term) ?? [];
  }

  termFrequency(term: string, docId: number): number {
    return this.frequencies.get(term)?.get(docId) ?? 0;
  }

  hasTerm(term: string): boolean {
    return this.postings.has(term);
  }

  get vocabularySize(): number {
    return this.postings.size;
  }
}
