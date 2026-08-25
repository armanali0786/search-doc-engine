const VOCABULARY = [
  'kubernetes',
  'scheduler',
  'cluster',
  'docker',
  'container',
  'network',
  'storage',
  'security',
  'deployment',
  'pipeline',
  'database',
  'cache',
  'index',
  'search',
  'ranking',
  'algorithm',
  'performance',
  'latency',
  'throughput',
  'monitoring',
];

export interface BenchmarkDocument {
  id: string;
  text: string;
  tokens: string[];
}

/** Deterministic pseudo-random generator so benchmark runs are reproducible. */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCorpus(size: number, wordsPerDoc = 40, seed = 42): BenchmarkDocument[] {
  const random = mulberry32(seed);
  const documents: BenchmarkDocument[] = [];

  for (let i = 0; i < size; i++) {
    const tokens: string[] = [];
    for (let w = 0; w < wordsPerDoc; w++) {
      const index = Math.floor(random() * VOCABULARY.length);
      tokens.push(VOCABULARY[index]!);
    }
    documents.push({ id: `doc-${i}`, text: tokens.join(' '), tokens });
  }

  return documents;
}
