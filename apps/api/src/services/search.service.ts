import { difference, intersect, topK, union } from '@doc-engine/dsa';
import type { SearchResponse, SearchResult, Suggestion } from '@doc-engine/shared';
import type { SearchHistoryRepository } from '../db/search-history.repository.js';
import { SearchAnalytics } from '../domain/analytics/search-analytics.js';
import { QueryCache } from '../domain/cache/query-cache.js';
import type { SearchIndex } from '../domain/indexing/search-index.js';
import { parseQuery } from '../domain/search/query-parser.js';
import type { RankingCandidate } from '../domain/search/ranking.js';
import { scoreCandidates } from '../domain/search/ranking.js';
import { buildSnippet } from '../domain/search/snippet.js';

export interface SearchOptions {
  q: string;
  limit: number;
  fileType?: string | undefined;
  category?: string | undefined;
  userId?: string | undefined;
}

const PREFIX_EXPANSION_LIMIT = 25;

export class SearchService {
  constructor(
    private readonly searchIndex: SearchIndex,
    private readonly queryCache: QueryCache,
    private readonly analytics: SearchAnalytics,
    private readonly searchHistory: SearchHistoryRepository,
  ) {}

  async search(options: SearchOptions): Promise<SearchResponse> {
    const startedAt = performance.now();

    const cached = this.queryCache.get(options.q, options.limit, options.fileType, options.category);
    if (cached) {
      void this.recordSearch(options, cached.total, true, performance.now() - startedAt).catch(() => {});
      return {
        query: options.q,
        results: cached.results,
        total: cached.total,
        tookMs: performance.now() - startedAt,
        cacheHit: true,
      };
    }

    const { results, total } = this.executeSearch(options);

    this.queryCache.set(options.q, options.limit, { results, total }, options.fileType, options.category);
    void this.recordSearch(options, total, false, performance.now() - startedAt).catch(() => {});

    return {
      query: options.q,
      results,
      total,
      tookMs: performance.now() - startedAt,
      cacheHit: false,
    };
  }

  private async recordSearch(
    options: SearchOptions,
    resultCount: number,
    cacheHit: boolean,
    tookMs: number,
  ): Promise<void> {
    this.analytics.recordSearch();
    await this.searchHistory.record({
      userId: options.userId ?? null,
      query: options.q,
      tookMs,
      resultCount,
      cacheHit,
    });
  }

  private executeSearch(options: SearchOptions): { results: SearchResult[]; total: number } {
    const parsed = parseQuery(options.q);

    const expandedPrefixTerms = parsed.prefixTerms.flatMap((prefix) =>
      this.searchIndex.suggest(prefix, PREFIX_EXPANSION_LIMIT).map((s) => s.term),
    );

    const queryTerms = [...new Set([...parsed.mustTerms, ...parsed.shouldTerms, ...expandedPrefixTerms])];

    let candidates: number[] | null = null;

    if (parsed.mustTerms.length > 0) {
      candidates = parsed.mustTerms
        .map((term) => this.searchIndex.postingList(term))
        .reduce((a, b) => intersect(a, b));
    }

    const orTerms = [...parsed.shouldTerms, ...expandedPrefixTerms];
    if (orTerms.length > 0) {
      const orCandidates = orTerms.map((term) => this.searchIndex.postingList(term)).reduce((a, b) => union(a, b));
      candidates = candidates ? union(candidates, orCandidates) : orCandidates;
    }

    if (candidates === null && parsed.phrases.length > 0) {
      const firstPhraseTerm = parsed.phrases[0]!.split(/\s+/)[0] ?? '';
      candidates = this.searchIndex.postingList(firstPhraseTerm);
    }

    if (candidates === null) {
      return { results: [], total: 0 };
    }

    if (parsed.mustNotTerms.length > 0) {
      const excluded = parsed.mustNotTerms
        .map((term) => this.searchIndex.postingList(term))
        .reduce((a, b) => union(a, b));
      candidates = difference(candidates, excluded);
    }

    if (parsed.phrases.length > 0) {
      candidates = candidates.filter((internalId) => {
        const meta = this.searchIndex.getMetaByInternalId(internalId);
        if (!meta) return false;
        const lowerText = meta.extractedText.toLowerCase();
        return parsed.phrases.every((phrase) => lowerText.includes(phrase));
      });
    }

    if (options.fileType) {
      candidates = candidates.filter(
        (internalId) => this.searchIndex.getMetaByInternalId(internalId)?.contentType === options.fileType,
      );
    }

    const rankingCandidates: RankingCandidate[] = candidates
      .map((internalId) => this.toRankingCandidate(internalId, queryTerms, options.category))
      .filter((c): c is RankingCandidate => c !== null);

    const scored = scoreCandidates(rankingCandidates);
    const scoreByDocId = new Map(scored.map((s) => [s.docId, s.score]));

    const top = topK(scored, options.limit, (s) => s.score);

    const results: SearchResult[] = top
      .map((s) => {
        const meta = this.searchIndex.getByUuid(s.docId);
        if (!meta) return null;
        this.searchIndex.recordHit(s.docId);
        return {
          documentId: s.docId,
          filename: meta.filename,
          score: scoreByDocId.get(s.docId) ?? 0,
          snippet: buildSnippet(meta.extractedText, queryTerms),
        };
      })
      .filter((r): r is SearchResult => r !== null);

    return { results, total: candidates.length };
  }

  private toRankingCandidate(
    internalId: number,
    queryTerms: string[],
    categoryFilter: string | undefined,
  ): RankingCandidate | null {
    const meta = this.searchIndex.getMetaByInternalId(internalId);
    if (!meta) return null;

    let matchedTermCount = 0;
    let termFrequencySum = 0;
    for (const term of queryTerms) {
      const tf = this.searchIndex.termFrequency(term, internalId);
      if (tf > 0) matchedTermCount++;
      termFrequencySum += tf;
    }

    return {
      internalId,
      docId: meta.id,
      matchedTermCount,
      totalQueryTerms: queryTerms.length,
      termFrequencySum,
      createdAtMs: meta.createdAtMs,
      popularity: this.searchIndex.popularity(internalId),
      categoryFilterApplied: Boolean(categoryFilter),
      categoryMatches: categoryFilter !== undefined && meta.category === categoryFilter,
    };
  }

  suggest(prefix: string, limit: number): Suggestion[] {
    return this.searchIndex.suggest(prefix, limit);
  }
}
