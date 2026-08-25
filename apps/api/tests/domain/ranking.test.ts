import { describe, expect, it } from 'vitest';
import type { RankingCandidate } from '../../src/domain/search/ranking.js';
import { scoreCandidates } from '../../src/domain/search/ranking.js';

function candidate(overrides: Partial<RankingCandidate>): RankingCandidate {
  return {
    internalId: 1,
    docId: 'doc-1',
    matchedTermCount: 1,
    totalQueryTerms: 1,
    termFrequencySum: 1,
    createdAtMs: Date.now(),
    popularity: 0,
    categoryFilterApplied: false,
    categoryMatches: false,
    ...overrides,
  };
}

describe('scoreCandidates', () => {
  it('scores a full keyword match with fresh, popular content higher', () => {
    const now = Date.now();
    const strong = candidate({
      docId: 'strong',
      matchedTermCount: 2,
      totalQueryTerms: 2,
      termFrequencySum: 10,
      createdAtMs: now,
      popularity: 10,
    });
    const weak = candidate({
      docId: 'weak',
      matchedTermCount: 1,
      totalQueryTerms: 2,
      termFrequencySum: 1,
      createdAtMs: now - 90 * 86_400_000,
      popularity: 0,
    });

    const [strongScore, weakScore] = scoreCandidates([strong, weak], undefined, now);
    expect(strongScore!.score).toBeGreaterThan(weakScore!.score);
  });

  it('produces scores between 0 and 1', () => {
    const scored = scoreCandidates([candidate({})]);
    expect(scored[0]!.score).toBeGreaterThanOrEqual(0);
    expect(scored[0]!.score).toBeLessThanOrEqual(1);
  });

  it('gives a neutral metadata score when no category filter is applied', () => {
    const now = Date.now();
    const [scored] = scoreCandidates(
      [candidate({ matchedTermCount: 0, totalQueryTerms: 0, termFrequencySum: 0, createdAtMs: now })],
      undefined,
      now,
    );
    // keywordRelevance=0, frequency=0, freshness=1 (age 0), popularity=0, metadata=0.5
    // score = 0.15*1 + 0.10*0.5 = 0.2
    expect(scored!.score).toBeCloseTo(0.2, 5);
  });
});
