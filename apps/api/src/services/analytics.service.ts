import type { AnalyticsSummary } from '@doc-engine/shared';
import type { DocumentsRepository } from '../db/documents.repository.js';
import type { SearchHistoryRepository } from '../db/search-history.repository.js';
import type { SearchAnalytics } from '../domain/analytics/search-analytics.js';
import type { QueryCache } from '../domain/cache/query-cache.js';
import type { SearchIndex } from '../domain/indexing/search-index.js';

const TOP_QUERIES_LIMIT = 10;

export class AnalyticsService {
  constructor(
    private readonly documents: DocumentsRepository,
    private readonly searchHistory: SearchHistoryRepository,
    private readonly searchAnalytics: SearchAnalytics,
    private readonly queryCache: QueryCache,
    private readonly searchIndex: SearchIndex,
  ) {}

  async summary(fromMs: number, toMs: number): Promise<AnalyticsSummary> {
    const from = new Date(fromMs);
    const to = new Date(toMs);

    const [historicalVolume, averageLatencyMs, topQueries, documentsIndexed] = await Promise.all([
      this.searchHistory.countInRange(from, to),
      this.searchHistory.averageLatencyMs(from, to),
      this.searchHistory.topQueries(TOP_QUERIES_LIMIT),
      this.documents.countByStatus('READY'),
    ]);

    const cacheStats = this.queryCache.stats();
    const totalCacheLookups = cacheStats.hits + cacheStats.misses;

    return {
      searchVolume: historicalVolume,
      cacheHitRatio: totalCacheLookups > 0 ? cacheStats.hits / totalCacheLookups : 0,
      documentsIndexed,
      indexSize: this.searchIndex.vocabularySize,
      averageLatencyMs,
      topQueries,
    };
  }

  liveSearchVolume(lastMinutes: number): number {
    return this.searchAnalytics.last(lastMinutes);
  }
}
