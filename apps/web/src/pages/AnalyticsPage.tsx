import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AnalyticsSummary } from '@doc-engine/shared';
import * as api from '../api/endpoints.js';

const DAY_MS = 86_400_000;

export function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const to = new Date().toISOString();
    const from = new Date(Date.now() - 7 * DAY_MS).toISOString();
    api
      .analyticsSummary(from, to)
      .then(setSummary)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!summary) return <p>Loading analytics...</p>;

  return (
    <div className="analytics-page">
      <h1>Search Analytics</h1>
      <div className="stat-grid">
        <Stat label="Search volume (7d)" value={summary.searchVolume} />
        <Stat label="Cache hit ratio" value={`${(summary.cacheHitRatio * 100).toFixed(1)}%`} />
        <Stat label="Documents indexed" value={summary.documentsIndexed} />
        <Stat label="Vocabulary size" value={summary.indexSize} />
        <Stat label="Avg. latency" value={`${summary.averageLatencyMs.toFixed(1)}ms`} />
      </div>

      <h2>Top queries</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={summary.topQueries}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="query" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#4f46e5" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-card">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
