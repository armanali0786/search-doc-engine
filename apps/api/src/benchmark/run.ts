import { intersect } from '@doc-engine/dsa';
import { SearchIndex, type IndexedDocumentMeta } from '../domain/indexing/search-index.js';
import { QueryCache } from '../domain/cache/query-cache.js';
import { generateCorpus } from './generate-corpus.js';

const CORPUS_SIZE = 20_000;
const QUERY_TERMS = ['kubernetes', 'scheduler'];
const REPEATS = 50;

function naiveSearch(documents: ReturnType<typeof generateCorpus>, terms: string[]): number {
  let matches = 0;
  for (const doc of documents) {
    if (terms.every((term) => doc.tokens.includes(term))) matches++;
  }
  return matches;
}

function timeIt(label: string, fn: () => void): number {
  const start = performance.now();
  fn();
  const elapsed = performance.now() - start;
  console.log(`${label}: ${elapsed.toFixed(2)}ms`);
  return elapsed;
}

function main(): void {
  console.log(`Generating synthetic corpus of ${CORPUS_SIZE} documents...`);
  const documents = generateCorpus(CORPUS_SIZE);

  const index = new SearchIndex();
  for (const doc of documents) {
    const meta: IndexedDocumentMeta = {
      id: doc.id,
      filename: `${doc.id}.txt`,
      contentType: 'text/plain',
      size: doc.text.length,
      createdAtMs: Date.now(),
      extractedText: doc.text,
      tokenCount: doc.tokens.length,
    };
    index.addDocument(meta, doc.tokens);
  }

  console.log('\n--- Naive linear scan (O(n * m)) ---');
  let naiveMatches = 0;
  timeIt('Naive search', () => {
    naiveMatches = naiveSearch(documents, QUERY_TERMS);
  });

  console.log('\n--- Inverted index + binary-search intersection (O(min posting length)) ---');
  let indexedMatches = 0;
  timeIt('Inverted index search', () => {
    const postings = QUERY_TERMS.map((term) => index.postingList(term));
    indexedMatches = postings.reduce((a, b) => intersect(a, b)).length;
  });

  console.log(`\nMatches — naive: ${naiveMatches}, indexed: ${indexedMatches}`);

  console.log('\n--- Cached repeated search (LRU) ---');
  const cache = new QueryCache({ capacity: 100, ttlMs: 60_000 });
  const cacheKey = QUERY_TERMS.join(' ');

  timeIt(`First lookup (miss) x${REPEATS}`, () => {
    for (let i = 0; i < REPEATS; i++) {
      cache.get(`${cacheKey}-${i}`, 10);
    }
  });

  cache.set(cacheKey, 10, { results: [], total: indexedMatches });
  timeIt(`Repeated lookup (hit) x${REPEATS}`, () => {
    for (let i = 0; i < REPEATS; i++) {
      cache.get(cacheKey, 10);
    }
  });

  console.log(`\nCache stats: ${JSON.stringify(cache.stats())}`);
}

main();
