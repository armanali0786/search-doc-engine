import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div className="container-editorial">
      {/* Hero Section */}
      <section className="hero-band">
        <div className="hero-content">
          <div style={{ marginBottom: '1rem' }}>
            <span className="badge-green">FIRST-PRINCIPLES DSA ENGINE</span>
          </div>
          <h1 style={{ fontSize: '3.25rem', lineHeight: 1.1, marginBottom: '1.25rem' }}>
            One data platform. <br />
            <span style={{ color: '#00684A' }}>Unlimited search potential.</span>
          </h1>
          <p className="hero-subhead">
            DocEngine is a full-stack, algorithmically driven document search platform. Built from scratch without third-party search tools, it uses custom Inverted Indexes, Trie Trees, O(1) LRU Caches, and Segment Trees.
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', margin: '2rem 0' }}>
            <Link to="/upload" className="btn-primary" style={{ padding: '12px 26px', fontSize: '1rem' }}>
              1. Upload Documents
            </Link>
            <Link to="/search" className="btn-secondary" style={{ padding: '12px 26px', fontSize: '1rem' }}>
              2. Try Live Search
            </Link>
            <Link to="/analytics" className="btn-secondary" style={{ padding: '12px 26px', fontSize: '1rem' }}>
              3. View Analytics
            </Link>
            <Link to="/engineering" className="btn-secondary" style={{ padding: '12px 26px', fontSize: '1rem' }}>
              4. Explore Engineering
            </Link>
          </div>

          <div className="hero-tags">
            <span className="badge-purple">HashMap O(1)</span>
            <span className="badge-orange">Trie Autocomplete</span>
            <span className="badge-blue">Inverted Index</span>
            <span className="badge-pill">Heap Top-K</span>
            <span className="badge-pill">LRU Cache</span>
            <span className="badge-pill">Segment Tree</span>
          </div>
        </div>

        {/* Product Code Mockup */}
        <div className="product-mockup-card-dark">
          <div className="mockup-header">
            <div className="window-dots">
              <span className="window-dot dot-red"></span>
              <span className="window-dot dot-yellow"></span>
              <span className="window-dot dot-green"></span>
            </div>
            <span className="mockup-title">doc-engine.ts — Core Architecture</span>
          </div>

          <div className="code-block">
            <div><span className="code-comment">// 1. Inverted Index Posting List Lookup &amp; Scoring</span></div>
            <div><span className="code-keyword">const</span> index = <span className="code-keyword">new</span> <span className="code-function">InvertedIndex</span>();</div>
            <div><span className="code-keyword">const</span> trie = <span className="code-keyword">new</span> <span className="code-function">Trie</span>();</div>
            <div><span className="code-keyword">const</span> lru = <span className="code-keyword">new</span> <span className="code-function">LRUCache</span>&lt;<span className="code-string">string</span>, <span className="code-function">SearchResult</span>[]&gt;(<span className="code-number">500</span>);</div>
            <br />
            <div><span className="code-comment">// 2. Query parsing &amp; Top-K retrieval via Min-Heap</span></div>
            <div><span className="code-keyword">const</span> candidates = index.<span className="code-function">postingList</span>(<span className="code-string">"resume"</span>);</div>
            <div><span className="code-keyword">const</span> topKResults = <span className="code-function">topK</span>(candidates, <span className="code-number">10</span>, (c) =&gt; c.score);</div>
            <div><span className="code-keyword">return</span> lru.<span className="code-function">set</span>(query, topKResults);</div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', fontSize: '0.75rem', color: 'var(--color-on-dark-soft)', fontFamily: 'var(--font-mono)' }}>
            <span>STATUS: <strong style={{ color: '#00ED64' }}>ACTIVE</strong></span>
            <span>DEBOUNCE: <strong>300ms</strong></span>
            <span>ALGORITHM: <strong>Heap Top-K</strong></span>
          </div>
        </div>
      </section>

      {/* What is DocEngine Section */}
      <section className="feature-section" style={{ marginTop: '4rem' }}>
        <div className="section-header">
          <span className="badge-pill" style={{ marginBottom: '1rem' }}>SYSTEM OVERVIEW</span>
          <h2>How DocEngine Works End-to-End</h2>
          <p className="text-muted">
            A complete 4-step pipeline designed for high performance, accuracy, and full algorithm transparency.
          </p>
        </div>

        <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <div className="feature-card" style={{ borderTop: '3px solid #9061F9' }}>
            <div className="feature-icon">📁</div>
            <h3>1. Multi-Format Upload</h3>
            <p>
              Upload PDF, DOCX, TXT, MD, CSV, or JSON documents. Text is automatically parsed, tokenized, and stored securely.
            </p>
            <Link to="/upload" style={{ color: '#00684A', fontWeight: 600, fontSize: '0.9rem', display: 'inline-block', marginTop: '1rem' }}>
              Upload Files ➔
            </Link>
          </div>

          <div className="feature-card" style={{ borderTop: '3px solid #FF6B00' }}>
            <div className="feature-icon">🔍</div>
            <h3>2. Live Search</h3>
            <p>
              Search documents in real time with 300ms debounce, Trie prefix autocomplete, and boolean query parsing.
            </p>
            <Link to="/search" style={{ color: '#00684A', fontWeight: 600, fontSize: '0.9rem', display: 'inline-block', marginTop: '1rem' }}>
              Start Search ➔
            </Link>
          </div>

          <div className="feature-card" style={{ borderTop: '3px solid #0284C7' }}>
            <div className="feature-icon">📊</div>
            <h3>3. Real-Time Analytics</h3>
            <p>
              Monitor search latencies, query throughput, cache hit ratios, and rolling 24-hour search volumes backed by Segment Trees.
            </p>
            <Link to="/analytics" style={{ color: '#00684A', fontWeight: 600, fontSize: '0.9rem', display: 'inline-block', marginTop: '1rem' }}>
              View Analytics ➔
            </Link>
          </div>

          <div className="feature-card" style={{ borderTop: '3px solid #00ED64' }}>
            <div className="feature-icon">🧠</div>
            <h3>4. Engineering Breakdown</h3>
            <p>
              Explore interactive visualizers for our custom Inverted Index, Trie Tree, O(1) LRU Cache, Min-Heap, and Segment Tree.
            </p>
            <Link to="/engineering" style={{ color: '#00684A', fontWeight: 600, fontSize: '0.9rem', display: 'inline-block', marginTop: '1rem' }}>
              View DSA Visuals ➔
            </Link>
          </div>
        </div>
      </section>

      {/* Callout Band */}
      <section className="callout-coral-band" style={{ marginTop: '5rem' }}>
        <div>
          <h2 style={{ fontSize: '2.25rem' }}>Ready to search your documents?</h2>
          <p>Get started by uploading your PDF, DOCX, or text files to the index.</p>
        </div>
        <Link to="/upload" className="btn-primary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
          Go to Document Upload
        </Link>
      </section>
    </div>
  );
}
