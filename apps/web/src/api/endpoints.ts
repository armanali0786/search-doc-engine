import type {
  AnalyticsSummary,
  AuthResponse,
  DocumentMetadata,
  RelatedDocument,
  SearchResponse,
  SuggestionsResponse,
} from '@doc-engine/shared';
import { apiRequest } from './client.js';

export function login(email: string, password: string): Promise<AuthResponse> {
  return apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });
}

export function register(email: string, password: string): Promise<AuthResponse> {
  return apiRequest('/api/auth/register', { method: 'POST', body: { email, password } });
}

export function search(q: string, limit = 10, fileType?: string, category?: string): Promise<SearchResponse> {
  return apiRequest('/api/search', { query: { q, limit, fileType, category } });
}

export function suggestions(q: string, limit = 8): Promise<SuggestionsResponse> {
  return apiRequest('/api/search/suggestions', { query: { q, limit } });
}

export function uploadDocument(file: File, category?: string): Promise<DocumentMetadata> {
  const formData = new FormData();
  formData.append('file', file);
  if (category) formData.append('category', category);
  return apiRequest('/api/documents', { method: 'POST', body: formData });
}

export function listDocuments(): Promise<DocumentMetadata[]> {
  return apiRequest('/api/documents');
}

export function getDocument(id: string): Promise<DocumentMetadata> {
  return apiRequest(`/api/documents/${id}`);
}

export function deleteDocument(id: string): Promise<void> {
  return apiRequest(`/api/documents/${id}`, { method: 'DELETE' });
}

export function relatedDocuments(id: string): Promise<{ related: RelatedDocument[] }> {
  return apiRequest(`/api/documents/${id}/related`);
}

export function analyticsSummary(from: string, to: string): Promise<AnalyticsSummary> {
  return apiRequest('/api/analytics/searches', { query: { from, to } });
}
