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

  return (
    <div className="container-editorial">
      {/* Hero Section */}
      <section className="hero-band">
        <div className="hero-content">
          <div style={{ marginBottom: '1rem' }}>
            <span className="badge-coral">DSA-POWERED ENGINE</span>
          </div>
          <h1>Intelligent Document Search</h1>
          <p className="hero-subhead">
            Engineered from fundamental Data Structures & Algorithms. Powered by Inverted Index posting lists, Trie prefix autocomplete, and O(1) LRU query caching.
          </p>

          <SearchBar
            initialQuery={initialQuery}
            onSearch={runSearch}
            onClear={handleClear}
            debounceMs={300}
          />

          <div className="hero-tags">
            <span className="badge-pill">HashMap O(1)</span>
            <span className="badge-pill">Trie Autocomplete</span>
            <span className="badge-pill">Binary Search Posting List</span>
            <span className="badge-pill">Heap Top-K</span>
            <span className="badge-pill">LRU Cache</span>
          </div>
        </div>

        {/* Product Mockup Card (Dark Navy Code Surface) */}
        <div className="product-mockup-card-dark">
          <div className="mockup-header">
            <div className="window-dots">
              <span className="window-dot dot-red"></span>
              <span className="window-dot dot-yellow"></span>
              <span className="window-dot dot-green"></span>
            </div>
            <span className="mockup-title">search-engine.ts — DocEngine Core</span>
          </div>

          <div className="code-block">
            <div><span className="code-comment">// Inverted Index Posting List Lookup & Scoring</span></div>
            <div><span className="code-keyword">const</span> index = <span className="code-keyword">new</span> <span className="code-function">InvertedIndex</span>();</div>
            <div><span className="code-keyword">const</span> trie = <span className="code-keyword">new</span> <span className="code-function">Trie</span>();</div>
            <div><span className="code-keyword">const</span> lru = <span className="code-keyword">new</span> <span className="code-function">LRUCache</span>&lt;<span className="code-string">string</span>, <span className="code-function">SearchResult</span>[]&gt;(<span className="code-number">500</span>);</div>
            <br />
            <div><span className="code-comment">// Query parsing & Top-K retrieval via Heap</span></div>
            <div><span className="code-keyword">const</span> candidates = index.<span className="code-function">postingList</span>(<span className="code-string">"kubernetes"</span>);</div>
            <div><span className="code-keyword">const</span> topKResults = <span className="code-function">topK</span>(candidates, <span className="code-number">10</span>, (c) =&gt; c.score);</div>
            <div><span className="code-keyword">return</span> lru.<span className="code-function">set</span>(query, topKResults);</div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', fontSize: '0.75rem', color: 'var(--color-on-dark-soft)', fontFamily: 'var(--font-mono)' }}>
            <span>STATUS: <strong style={{ color: 'var(--color-accent-teal)' }}>ACTIVE</strong></span>
            <span>DEBOUNCE: <strong>300ms</strong></span>
            <span>ALGORITHM: <strong>Heap Top-K</strong></span>
          </div>
        </div>
      </section>

      {/* Results Section */}
      {loading && (
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          <p className="text-muted" style={{ fontStyle: 'italic' }}>Traversing inverted index and scoring candidates...</p>
        </div>
      )}

      {error && (
        <div style={{ padding: '1.5rem', backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)', color: '#991b1b', margin: '2rem 0' }}>
          <strong>Search Error:</strong> {error}
        </div>
      )}

      {response && (
        <ResultsList
          results={response.results}
          total={response.total}
          tookMs={response.tookMs}
          cacheHit={response.cacheHit}
        />
      )}

      {/* Feature Grid Band */}
      <section className="feature-section">
        <div className="section-header">
          <span className="badge-pill" style={{ marginBottom: '1rem' }}>ARCHITECTURE</span>
          <h2>Built from First Principles</h2>
          <p className="text-muted">
            Every Data Structure in DocEngine solves a specific, high-frequency computational bottleneck in search.
          </p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Inverted Index</h3>
            <p>
              Maps terms directly to sorted posting lists, replacing full document scans with O(log N) binary search list lookups.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔤</div>
            <h3>Trie Autocomplete</h3>
            <p>
              Prefix-tree data structure offering instant character-by-character autocomplete suggestions in O(L + K) time.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🚀</div>
            <h3>O(1) LRU Cache</h3>
            <p>
              Combines a HashMap with a Doubly Linked List for constant-time read and write query caching.
            </p>
          </div>
        </div>
      </section>

      {/* Coral Full-Bleed Callout Band */}
      <section className="callout-coral-band">
        <div>
          <h2>Ready to index your document collection?</h2>
          <p>Support for PDF, DOCX, CSV, Markdown, and JSON documents with automatic tokenization.</p>
        </div>
        <a href="/upload" className="btn-secondary" style={{ backgroundColor: '#faf9f5', color: '#141413', padding: '12px 24px' }}>
          Upload Documents
        </a>
      </section>
    </div>
  );
}
