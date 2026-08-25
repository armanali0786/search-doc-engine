import { describe, expect, it } from 'vitest';
import { SearchAnalytics } from '../../src/domain/analytics/search-analytics.js';

describe('SearchAnalytics', () => {
  it('counts recorded searches within a recent range', () => {
    const analytics = new SearchAnalytics();
    const now = Date.now();

    analytics.recordSearch(now);
    analytics.recordSearch(now);
    analytics.recordSearch(now - 30_000);

    expect(analytics.rangeCount(now - 60_000, now)).toBeGreaterThanOrEqual(3);
  });

  it('returns zero for an empty window', () => {
    const analytics = new SearchAnalytics();
    expect(analytics.last(5)).toBe(0);
  });
});
