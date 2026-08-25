export interface RankingWeights {
  keywordRelevance: number;
  frequency: number;
  freshness: number;
  popularity: number;
  metadata: number;
}

export const DEFAULT_RANKING_WEIGHTS: RankingWeights = {
  keywordRelevance: 0.4,
  frequency: 0.2,
  freshness: 0.15,
  popularity: 0.15,
  metadata: 0.1,
};

const FRESHNESS_HALF_LIFE_DAYS = 30;
const MS_PER_DAY = 86_400_000;

export interface RankingCandidate {
  internalId: number;
  docId: string;
  matchedTermCount: number;
  totalQueryTerms: number;
  termFrequencySum: number;
  createdAtMs: number;
  popularity: number;
  categoryFilterApplied: boolean;
  categoryMatches: boolean;
}

export interface ScoredCandidate {
  docId: string;
  score: number;
}

function freshnessScore(createdAtMs: number, now: number): number {
  const ageDays = Math.max(0, (now - createdAtMs) / MS_PER_DAY);
  return Math.exp((-Math.LN2 * ageDays) / FRESHNESS_HALF_LIFE_DAYS);
}

function metadataScore(candidate: RankingCandidate): number {
  if (!candidate.categoryFilterApplied) return 0.5;
  return candidate.categoryMatches ? 1 : 0;
}

/**
 * Deterministic relevance scoring per the weighted formula:
 * score = keywordRelevance*0.40 + frequency*0.20 + freshness*0.15 + popularity*0.15 + metadata*0.10
 */
export function scoreCandidates(
  candidates: RankingCandidate[],
  weights: RankingWeights = DEFAULT_RANKING_WEIGHTS,
  now: number = Date.now(),
): ScoredCandidate[] {
  const maxFrequency = Math.max(1, ...candidates.map((c) => c.termFrequencySum));
  const maxPopularity = Math.max(1, ...candidates.map((c) => c.popularity));

  return candidates.map((candidate) => {
    const keywordRelevance =
      candidate.totalQueryTerms > 0 ? candidate.matchedTermCount / candidate.totalQueryTerms : 0;
    const frequency = candidate.termFrequencySum / maxFrequency;
    const freshness = freshnessScore(candidate.createdAtMs, now);
    const popularity = candidate.popularity / maxPopularity;
    const metadata = metadataScore(candidate);

    const score =
      keywordRelevance * weights.keywordRelevance +
      frequency * weights.frequency +
      freshness * weights.freshness +
      popularity * weights.popularity +
      metadata * weights.metadata;

    return { docId: candidate.docId, score };
  });
}
