import { HashMap, Trie } from '@doc-engine/dsa';
import { DocumentGraph, type RelationshipType } from '../graph/document-graph.js';
import { IdRegistry } from './id-registry.js';
import { InvertedIndex } from './inverted-index.js';

export interface IndexedDocumentMeta {
  id: string;
  filename: string;
  category?: string | undefined;
  contentType: string;
  size: number;
  createdAtMs: number;
  extractedText: string;
  tokenCount: number;
}

/** A term is "distinctive" (used for keyword-similarity graph edges) below this posting-list size. */
const HUB_TERM_THRESHOLD = 50;

/**
 * Composes the DSA primitives (HashMap document store, Trie, Inverted Index, Graph) into
 * the in-memory search index. This state is derived and can be rebuilt from Postgres.
 */
export class SearchIndex {
  private ids = new IdRegistry();
  private meta = new HashMap<number, IndexedDocumentMeta>();
  private hitCounts = new HashMap<number, number>();
  private trie = new Trie();
  private invertedIndex = new InvertedIndex();
  private documentGraph = new DocumentGraph();

  addDocument(docMeta: IndexedDocumentMeta, tokens: string[]): number {
    const internalId = this.ids.register(docMeta.id);
    this.meta.set(internalId, docMeta);
    this.invertedIndex.addDocument(internalId, tokens);

    const uniqueTerms = new Set(tokens);
    for (const term of uniqueTerms) this.trie.insert(term);

    this.linkRelatedDocuments(docMeta.id, uniqueTerms);
    return internalId;
  }

  private linkRelatedDocuments(docId: string, uniqueTerms: Set<string>): void {
    for (const term of uniqueTerms) {
      const postings = this.invertedIndex.postingList(term);
      if (postings.length > HUB_TERM_THRESHOLD) continue;

      for (const otherId of postings) {
        const otherUuid = this.ids.toUuid(otherId);
        if (otherUuid && otherUuid !== docId) {
          this.documentGraph.addRelation(docId, otherUuid, 'shared_keywords');
        }
      }
    }
  }

  removeDocument(docId: string): void {
    const internalId = this.ids.toInternal(docId);
    if (internalId === undefined) return;

    this.invertedIndex.removeDocument(internalId, this.tokensForDocument(internalId));
    this.meta.delete(internalId);
    this.hitCounts.delete(internalId);
    this.documentGraph.removeDocument(docId);
    this.ids.remove(docId);
  }

  private tokensForDocument(internalId: number): string[] {
    const docMeta = this.meta.get(internalId);
    return docMeta ? Array.from(new Set(this.tokenize(docMeta.extractedText))) : [];
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 0);
  }

  getByUuid(docId: string): IndexedDocumentMeta | undefined {
    const internalId = this.ids.toInternal(docId);
    return internalId !== undefined ? this.meta.get(internalId) : undefined;
  }

  toInternalId(docId: string): number | undefined {
    return this.ids.toInternal(docId);
  }

  toUuid(internalId: number): string | undefined {
    return this.ids.toUuid(internalId);
  }

  getMetaByInternalId(internalId: number): IndexedDocumentMeta | undefined {
    return this.meta.get(internalId);
  }

  recordHit(docId: string): void {
    const internalId = this.ids.toInternal(docId);
    if (internalId === undefined) return;
    this.hitCounts.set(internalId, (this.hitCounts.get(internalId) ?? 0) + 1);
  }

  popularity(internalId: number): number {
    return this.hitCounts.get(internalId) ?? 0;
  }

  postingList(term: string): number[] {
    return this.invertedIndex.postingList(term);
  }

  termFrequency(term: string, internalId: number): number {
    return this.invertedIndex.termFrequency(term, internalId);
  }

  suggest(prefix: string, limit: number) {
    return this.trie.suggest(prefix, limit);
  }

  related(docId: string, limit: number) {
    return this.documentGraph.related(docId, limit);
  }

  addExplicitRelation(a: string, b: string, relationship: RelationshipType): void {
    this.documentGraph.addRelation(a, b, relationship);
  }

  get documentCount(): number {
    return this.meta.size;
  }

  get vocabularySize(): number {
    return this.invertedIndex.vocabularySize;
  }
}
