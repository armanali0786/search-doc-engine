import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as api from '../api/endpoints.js';
import { ResultsList } from '../components/ResultsList.js';
import { SearchBar } from '../components/SearchBar.js';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [response, setResponse] = useState<Awaited<ReturnType<typeof api.search>> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runSearch(query: string): Promise<void> {
    if (!query.trim()) return;
    setSearchParams({ q: query });
    setLoading(true);
    setError(null);
    try {
      setResponse(await api.search(query));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialQuery.trim()) void runSearch(initialQuery);
  }, [initialQuery]);

  return (
    <div className="search-page">
      <SearchBar initialQuery={initialQuery} onSearch={runSearch} />
      {loading && <p>Searching...</p>}
      {error && <p className="error">{error}</p>}
      {response && (
        <ResultsList
          results={response.results}
          total={response.total}
          tookMs={response.tookMs}
          cacheHit={response.cacheHit}
        />
      )}
    </div>
  );
}
