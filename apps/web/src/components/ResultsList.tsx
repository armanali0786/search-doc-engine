import { Link } from 'react-router-dom';
import type { SearchResult } from '@doc-engine/shared';

interface ResultsListProps {
  results: SearchResult[];
  total: number;
  tookMs: number;
  cacheHit: boolean;
}

export function ResultsList({ results, total, tookMs, cacheHit }: ResultsListProps) {
  if (results.length === 0) {
    return (
      <div
        style={{
          padding: '3rem 2rem',
          textAlign: 'center',
          backgroundColor: 'var(--color-surface-card)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-hairline)',
          margin: '2rem 0',
        }}
      >
        <p className="text-muted" style={{ margin: 0 }}>
          No matching documents found in the inverted index.
        </p>
      </div>
    );
  }

  return (
    <div className="results-list" style={{ margin: '2.5rem 0' }}>
      <div className="results-meta">
        <span>
          Retrieved <strong>{total}</strong> result{total === 1 ? '' : 's'} in{' '}
          <strong className="text-mono">{tookMs.toFixed(2)}ms</strong>
        </span>
        {cacheHit ? (
          <span className="badge-pill" style={{ color: '#047857', backgroundColor: '#d1fae5', borderColor: '#a7f3d0' }}>
            ⚡ O(1) LRU Cache Hit
          </span>
        ) : (
          <span className="badge-pill">
            🔍 Inverted Index Heap Scan
          </span>
        )}
      </div>

      <div className="results-grid">
        {results.map((result) => (
          <article key={result.documentId} className="result-card">
            <div className="result-card-header">
              <Link to={`/documents/${result.documentId}`} className="result-title">
                {result.filename}
              </Link>
              <span className="result-score">relevance: {result.score.toFixed(3)}</span>
            </div>
            <p className="result-snippet" dangerouslySetInnerHTML={{ __html: result.snippet }} />
          </article>
        ))}
      </div>
    </div>
  );
}
