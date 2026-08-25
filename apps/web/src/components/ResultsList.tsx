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
    return <p className="empty-state">No results found.</p>;
  }

  return (
    <div className="results-list">
      <p className="results-meta">
        {total} result{total === 1 ? '' : 's'} in {tookMs.toFixed(1)}ms
        {cacheHit ? ' (cached)' : ''}
      </p>
      <ul>
        {results.map((result) => (
          <li key={result.documentId} className="result-item">
            <Link to={`/documents/${result.documentId}`}>{result.filename}</Link>
            <span className="score">score: {result.score.toFixed(3)}</span>
            <p className="snippet">{result.snippet}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
