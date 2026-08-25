import { useCallback, useEffect, useRef, useState } from 'react';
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
  const hasInitializedRef = useRef(false);

  const runSearch = useCallback(
    async (query: string): Promise<void> => {
      if (!query.trim()) return;
      setSearchParams({ q: query }, { replace: true });
      setLoading(true);
      setError(null);

      try {
        const res = await api.search(query);
        setResponse(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
        setResponse(null);
      } finally {
        setLoading(false);
      }
    },
    [setSearchParams],
  );

  const handleClear = useCallback(() => {
    setSearchParams({}, { replace: true });
    setResponse(null);
    setError(null);
  }, [setSearchParams]);

  // Handle initial page load with ?q= query param
  useEffect(() => {
    if (!hasInitializedRef.current && initialQuery.trim()) {
      hasInitializedRef.current = true;
      void runSearch(initialQuery);
    }
  }, [initialQuery, runSearch]);

  const currentQuery = response?.query || initialQuery || 'resume';
  const isCacheHit = response?.cacheHit ?? false;

  return (
    <div className="container-editorial">
      {/* Hero Section with Search Bar & Visual Pipeline Graph */}
      <section
        className="hero-band"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '2.5rem',
          alignItems: 'center',
          padding: '2.5rem 0',
        }}
      >
        {/* Left Side: Search Controls */}
        <div>
          <div style={{ marginBottom: '0.75rem' }}>
            <span className="badge-coral">LIVE SEARCH ENGINE</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', lineHeight: 1.15 }}>
            Intelligent Document Search
          </h1>
          <p className="hero-subhead" style={{ marginBottom: '1.5rem', fontSize: '1rem', color: '#52524e' }}>
            Search indexed documents instantly using Inverted Index posting lists, Trie prefix autocomplete, and O(1) LRU query caching.
          </p>

          <SearchBar
            initialQuery={initialQuery}
            onSearch={runSearch}
            onClear={handleClear}
            debounceMs={300}
          />

          <div className="hero-tags" style={{ marginTop: '1.25rem' }}>
            <span className="badge-pill">HashMap O(1)</span>
            <span className="badge-pill">Trie Autocomplete</span>
            <span className="badge-pill">Binary Search</span>
            <span className="badge-pill">Heap Top-K</span>
            <span className="badge-pill">LRU Cache</span>
          </div>
        </div>

        {/* Right Side: Interactive Search Execution Graph */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.75rem',
            boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em', color: '#cc785c', textTransform: 'uppercase' }}>
              SEARCH EXECUTION GRAPH
            </span>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#71717a' }}>
              Query: <strong>"{currentQuery}"</strong>
            </span>
          </div>

          {/* Graph Pipeline Diagram */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', position: 'relative' }}>
            {/* Step 1: Input Tokenizer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justify: 'space-between',
                padding: '0.75rem 1rem',
                backgroundColor: '#faf9f5',
                border: '1.5px solid #e4e4e7',
                borderRadius: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.1rem' }}>⌨️</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>1. Query Tokenizer</div>
                  <div style={{ fontSize: '0.75rem', color: '#71717a' }}>Normalize &amp; Clean Tokens</div>
                </div>
              </div>
              <span className="badge-pill" style={{ fontSize: '0.7rem', backgroundColor: '#e4e4e7' }}>
                300ms Debounce
              </span>
            </div>

            {/* Arrow */}
            <div style={{ textAlign: 'center', color: '#cc785c', fontSize: '0.9rem', lineHeight: 1 }}>↓</div>

            {/* Step 2: LRU Cache Decision Branch */}
            <div
              style={{
                padding: '0.85rem 1rem',
                backgroundColor: isCacheHit ? '#ecfdf5' : '#faf9f5',
                border: isCacheHit ? '1.5px solid #10b981' : '1.5px solid #e4e4e7',
                borderRadius: '8px',
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.1rem' }}>💾</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>2. O(1) LRU Query Cache</div>
                    <div style={{ fontSize: '0.75rem', color: '#71717a' }}>HashMap + Doubly Linked List</div>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    fontWeight: 700,
                    backgroundColor: isCacheHit ? '#10b981' : '#f4f4f5',
                    color: isCacheHit ? '#ffffff' : '#71717a',
                  }}
                >
                  {isCacheHit ? '⚡ CACHE HIT' : 'CACHE MISS'}
                </span>
              </div>
            </div>

            {/* Arrow */}
            <div style={{ textAlign: 'center', color: isCacheHit ? '#a1a1aa' : '#cc785c', fontSize: '0.9rem', lineHeight: 1 }}>
              {isCacheHit ? '↘ Skip Index' : '↓ (Miss Path)'}
            </div>

            {/* Step 3 & 4 Parallel Stage */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div
                style={{
                  padding: '0.75rem',
                  backgroundColor: !isCacheHit && response ? '#fff7ed' : '#faf9f5',
                  border: !isCacheHit && response ? '1.5px solid #f97316' : '1.5px solid #e4e4e7',
                  borderRadius: '8px',
                }}
              >
                <div style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>🌲</div>
                <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>3. Trie & Inverted Index</div>
                <div style={{ fontSize: '0.7rem', color: '#71717a', marginTop: '0.2rem' }}>Binary Posting Lists</div>
              </div>

              <div
                style={{
                  padding: '0.75rem',
                  backgroundColor: !isCacheHit && response ? '#fff7ed' : '#faf9f5',
                  border: !isCacheHit && response ? '1.5px solid #f97316' : '1.5px solid #e4e4e7',
                  borderRadius: '8px',
                }}
              >
                <div style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>📊</div>
                <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>4. Min-Heap Top-K</div>
                <div style={{ fontSize: '0.7rem', color: '#71717a', marginTop: '0.2rem' }}>Multi-Factor Scoring</div>
              </div>
            </div>

            {/* Arrow */}
            <div style={{ textAlign: 'center', color: '#cc785c', fontSize: '0.9rem', lineHeight: 1 }}>↓</div>

            {/* Step 5: Final Output */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justify: 'space-between',
                padding: '0.75rem 1rem',
                backgroundColor: '#181715',
                color: '#ffffff',
                borderRadius: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.1rem' }}>🎯</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>5. Ranked Search Results</div>
                  <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>
                    {response ? `${response.total} Documents (${response.tookMs}ms)` : 'Ready to search'}
                  </div>
                </div>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#cc785c', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                READY
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Loading Indicator */}
      {loading && (
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          <p className="text-muted" style={{ fontStyle: 'italic', fontSize: '1.1rem' }}>
            ⚡ Binary searching inverted index posting lists &amp; ranking top candidates via Min-Heap...
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div style={{ padding: '1.5rem', backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)', color: '#991b1b', margin: '2rem 0' }}>
          <strong>Search Error:</strong> {error}
        </div>
      )}

      {/* Live Search Telemetry Breakdown */}
      {response && (
        <div style={{ margin: '2rem 0', backgroundColor: '#ffffff', padding: '1.5rem 2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: '#141413' }}>
              🔍 Search Results &amp; Execution Telemetry for <span style={{ color: '#cc785c' }}>"{response.query}"</span>
            </h3>
            <span style={{ fontSize: '0.85rem', color: '#71717a', fontFamily: 'var(--font-mono)' }}>
              Execution Time: <strong>{response.tookMs} ms</strong>
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.9rem' }}>
            <div style={{ backgroundColor: '#faf9f5', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <div style={{ color: '#71717a', fontSize: '0.75rem', fontWeight: 600 }}>RESULTS FOUND</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#141413', marginTop: '0.25rem' }}>{response.total} Documents</div>
            </div>

            <div style={{ backgroundColor: '#faf9f5', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <div style={{ color: '#71717a', fontSize: '0.75rem', fontWeight: 600 }}>CACHE ENGINE</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: response.cacheHit ? '#10b981' : '#cc785c', marginTop: '0.25rem' }}>
                {response.cacheHit ? 'O(1) Cache Hit' : 'O(log N) Index Miss'}
              </div>
            </div>

            <div style={{ backgroundColor: '#faf9f5', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <div style={{ color: '#71717a', fontSize: '0.75rem', fontWeight: 600 }}>SEARCH ALGORITHM</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#141413', marginTop: '0.25rem' }}>Heap Top-K</div>
            </div>
          </div>
        </div>
      )}

      {/* Results List */}
      {response && (
        <ResultsList
          results={response.results}
          total={response.total}
          tookMs={response.tookMs}
          cacheHit={response.cacheHit}
        />
      )}

      {/* Step-by-Step Architecture Explanation */}
      <section className="feature-section" style={{ marginTop: '4rem' }}>
        <div className="section-header">
          <span className="badge-pill" style={{ marginBottom: '1rem' }}>UNDER THE HOOD</span>
          <h2>What Happens When You Perform a Search?</h2>
          <p className="text-muted">
            The exact 4-stage algorithmic pipeline executed every time a query is dispatched.
          </p>
        </div>

        <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <div className="feature-card" style={{ position: 'relative' }}>
            <div className="badge-coral" style={{ fontSize: '0.7rem', marginBottom: '0.5rem' }}>STAGE 1</div>
            <h3>300ms Input Debounce &amp; Normalization</h3>
            <p>
              Input events are debounced for 300ms to prevent query spamming. Terms are lowercased, stripped of punctuation, and split into tokens.
            </p>
          </div>

          <div className="feature-card" style={{ position: 'relative' }}>
            <div className="badge-coral" style={{ fontSize: '0.7rem', marginBottom: '0.5rem' }}>STAGE 2</div>
            <h3>O(1) LRU Query Cache Check</h3>
            <p>
              The query is checked against our HashMap + Doubly Linked List cache. On a hit, cached results return instantly without database or index lookups.
            </p>
          </div>

          <div className="feature-card" style={{ position: 'relative' }}>
            <div className="badge-coral" style={{ fontSize: '0.7rem', marginBottom: '0.5rem' }}>STAGE 3</div>
            <h3>Inverted Index Posting List Lookup</h3>
            <p>
              On a cache miss, DocEngine binary searches the posting list for each term. Multi-term queries evaluate Set Intersection in O(N1 + N2) time.
            </p>
          </div>

          <div className="feature-card" style={{ position: 'relative' }}>
            <div className="badge-coral" style={{ fontSize: '0.7rem', marginBottom: '0.5rem' }}>STAGE 4</div>
            <h3>Min-Heap Top-K Relevance Ranking</h3>
            <p>
              Candidates are scored using a weighted multi-factor formula (TF-IDF + freshness decay + popularity). A Min-Heap extracts the top K results in O(N log K) time.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
