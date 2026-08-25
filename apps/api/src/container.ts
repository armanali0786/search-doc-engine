import type { Env } from './config/env.js';
import { createPool } from './db/pool.js';
import { DocumentContentRepository } from './db/document-content.repository.js';
import { DocumentRelationsRepository } from './db/document-relations.repository.js';
import { DocumentsRepository } from './db/documents.repository.js';
import { SearchHistoryRepository } from './db/search-history.repository.js';
import { UsersRepository } from './db/users.repository.js';
import { SearchAnalytics } from './domain/analytics/search-analytics.js';
import { QueryCache } from './domain/cache/query-cache.js';
import { SearchIndex } from './domain/indexing/search-index.js';
import type { Logger } from './lib/logger.js';
import { LocalFsStorage } from './storage/local-fs-storage.js';
import type { ObjectStorage } from './storage/object-storage.js';
import { AnalyticsService } from './services/analytics.service.js';
import { AuthService } from './services/auth.service.js';
import { DocumentService } from './services/document.service.js';
import { IndexingService } from './services/indexing.service.js';
import { SearchService } from './services/search.service.js';

export interface Container {
  env: Env;
  logger: Logger;
  searchIndex: SearchIndex;
  documentService: DocumentService;
  indexingService: IndexingService;
  searchService: SearchService;
  analyticsService: AnalyticsService;
  authService: AuthService;
}

export function buildContainer(env: Env, logger: Logger): Container {
  const db = createPool(env);

  const usersRepo = new UsersRepository(db);
  const documentsRepo = new DocumentsRepository(db);
  const documentContentRepo = new DocumentContentRepository(db);
  const documentRelationsRepo = new DocumentRelationsRepository(db);
  const searchHistoryRepo = new SearchHistoryRepository(db);

  const storage: ObjectStorage = new LocalFsStorage(env.STORAGE_LOCAL_PATH);

  const searchIndex = new SearchIndex();
  const searchAnalytics = new SearchAnalytics();
  const queryCache = new QueryCache({
    capacity: env.QUERY_CACHE_CAPACITY,
    ttlMs: env.QUERY_CACHE_TTL_MS,
  });

  const indexingService = new IndexingService(
    searchIndex,
    documentsRepo,
    documentContentRepo,
    documentRelationsRepo,
    storage,
    logger,
  );

  const documentService = new DocumentService(documentsRepo, storage, indexingService, searchIndex);
  const searchService = new SearchService(searchIndex, queryCache, searchAnalytics, searchHistoryRepo);
  const analyticsService = new AnalyticsService(
    documentsRepo,
    searchHistoryRepo,
    searchAnalytics,
    queryCache,
    searchIndex,
  );
  const authService = new AuthService(usersRepo);

  return {
    env,
    logger,
    searchIndex,
    documentService,
    indexingService,
    searchService,
    analyticsService,
    authService,
  };
}
