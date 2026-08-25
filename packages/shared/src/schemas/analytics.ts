import { z } from 'zod';

export const analyticsRangeRequestSchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
});
export type AnalyticsRangeRequest = z.infer<typeof analyticsRangeRequestSchema>;

export const analyticsSummarySchema = z.object({
  searchVolume: z.number().int().nonnegative(),
  cacheHitRatio: z.number().min(0).max(1),
  documentsIndexed: z.number().int().nonnegative(),
  indexSize: z.number().int().nonnegative(),
  averageLatencyMs: z.number().nonnegative(),
  topQueries: z.array(z.object({ query: z.string(), count: z.number().int().nonnegative() })),
});
export type AnalyticsSummary = z.infer<typeof analyticsSummarySchema>;
