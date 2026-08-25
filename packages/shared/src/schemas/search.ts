import { z } from 'zod';

export const searchRequestSchema = z.object({
  q: z.string().min(1).max(500),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  fileType: z.string().optional(),
  category: z.string().optional(),
  owner: z.string().uuid().optional(),
});
export type SearchRequest = z.infer<typeof searchRequestSchema>;

export const searchResultSchema = z.object({
  documentId: z.string().uuid(),
  filename: z.string(),
  score: z.number(),
  snippet: z.string(),
});
export type SearchResult = z.infer<typeof searchResultSchema>;

export const searchResponseSchema = z.object({
  query: z.string(),
  results: z.array(searchResultSchema),
  total: z.number().int().nonnegative(),
  tookMs: z.number().nonnegative(),
  cacheHit: z.boolean(),
});
export type SearchResponse = z.infer<typeof searchResponseSchema>;

export const suggestionsRequestSchema = z.object({
  q: z.string().min(1).max(100),
  limit: z.coerce.number().int().min(1).max(20).default(10),
});
export type SuggestionsRequest = z.infer<typeof suggestionsRequestSchema>;

export const suggestionSchema = z.object({
  term: z.string(),
  frequency: z.number().int().nonnegative(),
  popularity: z.number().nonnegative(),
});
export type Suggestion = z.infer<typeof suggestionSchema>;

export const suggestionsResponseSchema = z.object({
  suggestions: z.array(suggestionSchema),
});
export type SuggestionsResponse = z.infer<typeof suggestionsResponseSchema>;
