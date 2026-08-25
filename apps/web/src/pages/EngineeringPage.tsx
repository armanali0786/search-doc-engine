import { useState } from 'react';

export function EngineeringPage() {
  const [activeTab, setActiveTab] = useState<'inverted' | 'trie' | 'lru' | 'heap' | 'segment'>('inverted');

  // Inverted Index Demo State
  const [indexQuery, setIndexQuery] = useState('resume');
  
  // Trie Tree Demo State
  const [triePrefix, setTriePrefix] = useState('res');

  // LRU Cache Demo State
  const [lruCache, setLruCache] = useState<Array<{ key: string; val: string }>>([
    { key: 'q=kubernetes', val: '10 results' },
    { key: 'q=resume', val: '3 results' },
    { key: 'q=docker', val: '14 results' },
  ]);
  const [lruInput, setLruInput] = useState('');

  // Sample data for inverted index
  const postingLists: Record<string, number[]> = {
    resume: [1, 4, 7, 12],
    kubernetes: [2, 4, 9, 15, 18],
    docker: [4, 7, 9, 21],
    search: [1, 2, 7, 12, 15],
  };

  const currentList = postingLists[indexQuery.toLowerCase()] ?? [1, 3, 8];

  function handleLruAccess(key: string) {
    if (!key.trim()) return;
    setLruCache((prev) => {
      const filtered = prev.filter((item) => item.key !== key);
      // Push to HEAD (top)
      const updated = [{ key, val: 'Hit Result' }, ...filtered];
      // Max capacity 4
      return updated.slice(0, 4);
    });
    setLruInput('');
  }

  return (
    <div className="container-editorial" style={{ paddingTop: '2.5rem', paddingBottom: '5rem' }}>
      {/* Page Header */}
      <section className="section-header" style={{ textAlign: 'left', marginBottom: '3rem' }}>
        <span className="badge-green" style={{ marginBottom: '1rem', display: 'inline-block' }}>
          DEEP COMPUTER SCIENCE & ARCHITECTURE
        </span>
        <h1 style={{ fontSize: '2.8rem', lineHeight: 1.15, marginBottom: '1rem' }}>
          Under the Hood: Engineering DocEngine
        </h1>
        <p className="text-muted" style={{ fontSize: '1.15rem', maxWidth: '800px' }}>
          DocEngine does not outsource search to third-party databases. Every core Data Structure—Inverted Index, Trie, LRU Cache, Heap, and Segment Tree—was built from first principles in pure TypeScript.
        </p>
      </section>

      {/* Tab Navigation */}
      <div className="engineering-tabs" style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn-secondary ${activeTab === 'inverted' ? 'active-tab' : ''}`}
          onClick={() => setActiveTab('inverted')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'inverted' ? '#50ab76' : '#ffffff',
            color: activeTab === 'inverted' ? '#ffffff' : 'var(--color-ink)',
            border: activeTab === 'inverted' ? 'none' : '1px solid var(--color-hairline-strong)',
            borderRadius: '9999px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: activeTab === 'inverted' ? '0 2px 8px rgba(80, 171, 118, 0.35)' : 'none',
          }}
        >
          1. Inverted Index (O(log N))
        </button>

        <button
          type="button"
          className={`btn-secondary ${activeTab === 'trie' ? 'active-tab' : ''}`}
          onClick={() => setActiveTab('trie')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'trie' ? '#50ab76' : '#ffffff',
            color: activeTab === 'trie' ? '#ffffff' : 'var(--color-ink)',
            border: activeTab === 'trie' ? 'none' : '1px solid var(--color-hairline-strong)',
            borderRadius: '9999px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: activeTab === 'trie' ? '0 2px 8px rgba(80, 171, 118, 0.35)' : 'none',
          }}
        >
          2. Trie Prefix Tree (O(L))
        </button>

        <button
          type="button"
          className={`btn-secondary ${activeTab === 'lru' ? 'active-tab' : ''}`}
          onClick={() => setActiveTab('lru')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'lru' ? '#50ab76' : '#ffffff',
            color: activeTab === 'lru' ? '#ffffff' : 'var(--color-ink)',
            border: activeTab === 'lru' ? 'none' : '1px solid var(--color-hairline-strong)',
            borderRadius: '9999px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: activeTab === 'lru' ? '0 2px 8px rgba(80, 171, 118, 0.35)' : 'none',
          }}
        >
          3. O(1) LRU Cache
        </button>

        <button
          type="button"
          className={`btn-secondary ${activeTab === 'heap' ? 'active-tab' : ''}`}
          onClick={() => setActiveTab('heap')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'heap' ? '#50ab76' : '#ffffff',
            color: activeTab === 'heap' ? '#ffffff' : 'var(--color-ink)',
            border: activeTab === 'heap' ? 'none' : '1px solid var(--color-hairline-strong)',
            borderRadius: '9999px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: activeTab === 'heap' ? '0 2px 8px rgba(80, 171, 118, 0.35)' : 'none',
          }}
        >
          4. Min-Heap Top-K
        </button>

        <button
          type="button"
          className={`btn-secondary ${activeTab === 'segment' ? 'active-tab' : ''}`}
          onClick={() => setActiveTab('segment')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'segment' ? '#50ab76' : '#ffffff',
            color: activeTab === 'segment' ? '#ffffff' : 'var(--color-ink)',
            border: activeTab === 'segment' ? 'none' : '1px solid var(--color-hairline-strong)',
            borderRadius: '9999px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: activeTab === 'segment' ? '0 2px 8px rgba(80, 171, 118, 0.35)' : 'none',
          }}
        >
          5. Segment Tree Telemetry
        </button>
      </div>

      {/* Interactive Visualizer Card */}
      <div className="card" style={{ padding: '2.5rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-lg)', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid var(--color-border)' }}>
        
        {/* 1. INVERTED INDEX TAB */}
        {activeTab === 'inverted' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Inverted Index & Posting Lists</h2>
                <p className="text-muted">
                  Instead of scanning entire text files (O(N) full table scan), terms are mapped to sorted integer posting lists. Set intersection computes boolean AND queries instantly.
                </p>
              </div>
              <span className="badge-pill" style={{ fontFamily: 'var(--font-mono)' }}>Complexity: O(log N)</span>
            </div>

            {/* Interactive Control */}
            <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Select Term:</label>
              {['resume', 'kubernetes', 'docker', 'search'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setIndexQuery(term)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: indexQuery === term ? 'var(--color-primary)' : '#faf9f5',
                    color: indexQuery === term ? '#ffffff' : '#141413',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  "{term}"
                </button>
              ))}
            </div>

            {/* Visual Posting List Graph */}
            <div className="product-mockup-card-dark" style={{ marginBottom: '2rem' }}>
              <div className="mockup-header">
                <span className="mockup-title">InvertedIndex.postingList("{indexQuery}")</span>
              </div>
              <div style={{ padding: '1rem', fontFamily: 'var(--font-mono)' }}>
                <div style={{ color: 'var(--color-on-dark-soft)', marginBottom: '0.75rem' }}>
                  // Direct HashMap Term Lookup -&gt; Returns Sorted Integer Array
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>"{indexQuery}":</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {currentList.map((docId) => (
                      <div
                        key={docId}
                        style={{
                          padding: '8px 14px',
                          backgroundColor: '#50ab76',
                          color: '#ffffff',
                          borderRadius: '6px',
                          fontWeight: 'bold',
                          boxShadow: '0 2px 8px rgba(80,171,118,0.3)',
                        }}
                      >
                        Doc #{docId}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#faf9f5', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ marginBottom: '0.5rem' }}>💡 How It Works:</h4>
              <p style={{ fontSize: '0.95rem', color: '#52524e' }}>
                When searching for multiple terms (e.g. <code>resume AND kubernetes</code>), DocEngine runs a 2-pointer <strong>Set Intersection algorithm</strong> over the two posting lists in O(N1 + N2) time, completely avoiding costly SQL table scans.
              </p>
            </div>
          </div>
        )}

        {/* 2. TRIE PREFIX TREE TAB */}
        {activeTab === 'trie' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Trie Prefix Autocomplete Tree</h2>
                <p className="text-muted">
                  Character-by-character tree structure that resolves autocomplete suggestions in O(L) time (length of prefix), independent of total document volume.
                </p>
              </div>
              <span className="badge-pill" style={{ fontFamily: 'var(--font-mono)' }}>Complexity: O(L)</span>
            </div>

            {/* Interactive Prefix Input */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>Type Prefix to Traverse Trie Nodes:</label>
              <input
                type="text"
                className="search-input"
                value={triePrefix}
                onChange={(e) => setTriePrefix(e.target.value)}
                placeholder="Type e.g. 're', 'ku', 'doc'..."
                style={{ maxWidth: '400px' }}
              />
            </div>

            {/* Visual Trie Path Nodes */}
            <div style={{ backgroundColor: '#181715', padding: '1.5rem', borderRadius: 'var(--radius-md)', color: '#ffffff', marginBottom: '2rem', fontFamily: 'var(--font-mono)' }}>
              <div style={{ color: 'var(--color-on-dark-soft)', marginBottom: '1rem' }}>
                // Live Trie Node Traversal Path
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ padding: '8px 14px', border: '1px solid #52524e', borderRadius: '50%', textAlign: 'center' }}>[ROOT]</div>
                {triePrefix.split('').map((char, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ color: '#50ab76', fontWeight: 'bold' }}>➔</span>
                    <div
                      style={{
                        padding: '10px 16px',
                        backgroundColor: '#50ab76',
                        color: '#ffffff',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 10px rgba(80,171,118,0.4)',
                      }}
                    >
                      '{char}'
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ backgroundColor: '#faf9f5', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ marginBottom: '0.5rem' }}>💡 How It Works:</h4>
              <p style={{ fontSize: '0.95rem', color: '#52524e' }}>
                Each character points to child nodes. Once the prefix path is traversed, Depth-First Search (DFS) yields matching suggestions without touching the disk or database.
              </p>
            </div>
          </div>
        )}

        {/* 3. O(1) LRU CACHE TAB */}
        {activeTab === 'lru' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>O(1) LRU Query Cache</h2>
                <p className="text-muted">
                  Combines a HashMap (for instant key lookup) with a Doubly Linked List (for O(1) node promotion to HEAD and eviction from TAIL).
                </p>
              </div>
              <span className="badge-pill" style={{ fontFamily: 'var(--font-mono)' }}>Complexity: O(1)</span>
            </div>

            {/* Interactive LRU Control */}
            <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="search-input"
                value={lruInput}
                onChange={(e) => setLruInput(e.target.value)}
                placeholder="Enter query key (e.g. q=react)"
                style={{ maxWidth: '300px' }}
              />
              <button
                type="button"
                className="btn-primary"
                onClick={() => handleLruAccess(lruInput)}
                style={{ padding: '10px 20px' }}
              >
                Access / Cache Query
              </button>
            </div>

            {/* Visual Doubly Linked List */}
            <div style={{ backgroundColor: '#181715', padding: '1.5rem', borderRadius: 'var(--radius-md)', color: '#ffffff', marginBottom: '2rem', fontFamily: 'var(--font-mono)' }}>
              <div style={{ color: 'var(--color-on-dark-soft)', marginBottom: '1rem' }}>
                // Doubly Linked List State (Capacity: 4 items)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ color: '#10b981', fontWeight: 'bold' }}>[HEAD / Most Recent]</div>
                {lruCache.map((item, idx) => (
                  <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        padding: '10px 14px',
                        backgroundColor: idx === 0 ? '#50ab76' : '#27272a',
                        color: '#ffffff',
                        border: '1px solid #52524e',
                        borderRadius: '8px',
                        fontSize: '0.9rem',
                      }}
                    >
                      <div><strong>{item.key}</strong></div>
                      <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>{item.val}</div>
                    </div>
                    {idx < lruCache.length - 1 && <span style={{ color: '#71717a' }}>⇄</span>}
                  </div>
                ))}
                <div style={{ color: '#ef4444', fontWeight: 'bold' }}>[TAIL / Oldest]</div>
              </div>
            </div>

            <div style={{ backgroundColor: '#faf9f5', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ marginBottom: '0.5rem' }}>💡 How It Works:</h4>
              <p style={{ fontSize: '0.95rem', color: '#52524e' }}>
                When a query is requested again, its node is spliced out of the list and moved to <code>HEAD</code> in O(1) time. If capacity is exceeded, the node at <code>TAIL</code> is evicted in O(1) time.
              </p>
            </div>
          </div>
        )}

        {/* 4. MIN-HEAP TOP-K TAB */}
        {activeTab === 'heap' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Min-Heap Top-K Candidate Retrieval</h2>
                <p className="text-muted">
                  Instead of sorting all 100,000 document matches (O(N log N)), DocEngine uses a Min-Heap Priority Queue to extract only the top K relevant items in O(N log K) time.
                </p>
              </div>
              <span className="badge-pill" style={{ fontFamily: 'var(--font-mono)' }}>Complexity: O(N log K)</span>
            </div>

            {/* Heap Diagram */}
            <div style={{ backgroundColor: '#181715', padding: '2rem', borderRadius: 'var(--radius-md)', color: '#ffffff', marginBottom: '2rem', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
              <div style={{ color: 'var(--color-on-dark-soft)', marginBottom: '1.5rem', textAlign: 'left' }}>
                // Min-Heap Tree Structure (Root = Minimum Score in Top-K)
              </div>
              
              <div style={{ display: 'inline-block', position: 'relative' }}>
                <div style={{ padding: '12px 20px', backgroundColor: '#50ab76', color: '#ffffff', borderRadius: '8px', fontWeight: 'bold', display: 'inline-block' }}>
                  Root (Score: 0.72)
                </div>
                <div style={{ margin: '1rem 0', display: 'flex', gap: '3rem', justifyContent: 'center' }}>
                  <div style={{ padding: '10px 16px', backgroundColor: '#27272a', border: '1px solid #52524e', borderRadius: '8px' }}>
                    Doc #4 (Score: 0.88)
                  </div>
                  <div style={{ padding: '10px 16px', backgroundColor: '#27272a', border: '1px solid #52524e', borderRadius: '8px' }}>
                    Doc #7 (Score: 0.94)
                  </div>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#faf9f5', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ marginBottom: '0.5rem' }}>💡 How It Works:</h4>
              <p style={{ fontSize: '0.95rem', color: '#52524e' }}>
                As candidates are scored, if a candidate's score exceeds the Min-Heap root score, the root is popped and the new candidate is inserted in O(log K) time.
              </p>
            </div>
          </div>
        )}

        {/* 5. SEGMENT TREE TAB */}
        {activeTab === 'segment' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Segment Tree Rolling Telemetry</h2>
                <p className="text-muted">
                  Stores search query volume across 24-hour minute buckets. Querying any time window completes in O(log N) range tree steps instead of costly SQL aggregation.
                </p>
              </div>
              <span className="badge-pill" style={{ fontFamily: 'var(--font-mono)' }}>Complexity: O(log N)</span>
            </div>

            {/* Segment Tree Visualizer */}
            <div style={{ backgroundColor: '#181715', padding: '2rem', borderRadius: 'var(--radius-md)', color: '#ffffff', marginBottom: '2rem', fontFamily: 'var(--font-mono)' }}>
              <div style={{ color: 'var(--color-on-dark-soft)', marginBottom: '1.5rem' }}>
                // Segment Tree Range Sum Query [Minute 0 to 1440]
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', textAlign: 'center' }}>
                <div style={{ padding: '1rem', backgroundColor: '#001922', borderRadius: '8px', border: '1px solid rgba(0,237,100,0.2)' }}>
                  <div style={{ color: '#00ED64', fontWeight: 'bold' }}>Bucket 00:00 - 06:00</div>
                  <div style={{ fontSize: '1.2rem', marginTop: '0.5rem' }}>142 searches</div>
                </div>

                <div style={{ padding: '1rem', backgroundColor: '#001922', borderRadius: '8px', border: '1px solid rgba(0,237,100,0.2)' }}>
                  <div style={{ color: '#00ED64', fontWeight: 'bold' }}>Bucket 06:00 - 12:00</div>
                  <div style={{ fontSize: '1.2rem', marginTop: '0.5rem' }}>389 searches</div>
                </div>

                <div style={{ padding: '1rem', backgroundColor: '#001922', borderRadius: '8px', border: '1px solid rgba(0,237,100,0.2)' }}>
                  <div style={{ color: '#00ED64', fontWeight: 'bold' }}>Bucket 12:00 - 18:00</div>
                  <div style={{ fontSize: '1.2rem', marginTop: '0.5rem' }}>512 searches</div>
                </div>

                <div style={{ padding: '1rem', backgroundColor: '#001922', borderRadius: '8px', border: '1px solid rgba(0,237,100,0.2)' }}>
                  <div style={{ color: '#00ED64', fontWeight: 'bold' }}>Bucket 18:00 - 24:00</div>
                  <div style={{ fontSize: '1.2rem', marginTop: '0.5rem' }}>201 searches</div>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#faf9f5', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ marginBottom: '0.5rem' }}>💡 How It Works:</h4>
              <p style={{ fontSize: '0.95rem', color: '#52524e' }}>
                Each parent node stores the pre-computed sum of its children. Range queries combine pre-calculated sub-tree sums in O(log N) time rather than iterating over raw log rows.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
