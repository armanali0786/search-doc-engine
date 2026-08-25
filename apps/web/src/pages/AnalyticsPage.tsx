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

  if (error) return (
    <div className="container-editorial">
      <div style={{ padding: '2rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: 'var(--radius-lg)' }}>
        Failed to load analytics: {error}
      </div>
    </div>
  );

  if (!summary) return (
    <div className="container-editorial" style={{ textAlign: 'center', padding: '5rem' }}>
      <p className="text-muted" style={{ fontStyle: 'italic' }}>Loading system telemetry...</p>
    </div>
  );

  return (
    <div className="container-editorial">
      <div style={{ marginBottom: '2.5rem' }}>
        <span className="badge-coral">SYSTEM TELEMETRY</span>
        <h1 style={{ marginTop: '0.5rem' }}>Search Analytics & Metrics</h1>
        <p className="text-muted" style={{ fontSize: '1.1rem' }}>
          Real-time performance indicators, query cache hit ratios, and index segment statistics.
        </p>
      </div>

      <div className="stat-grid">
        <Stat label="Search volume (7d)" value={summary.searchVolume} />
        <Stat label="Cache hit ratio" value={`${(summary.cacheHitRatio * 100).toFixed(1)}%`} />
        <Stat label="Documents indexed" value={summary.documentsIndexed} />
        <Stat label="Vocabulary size" value={summary.indexSize} />
        <Stat label="Avg. latency" value={`${summary.averageLatencyMs.toFixed(1)}ms`} />
      </div>

      <div className="chart-card-dark">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3>Top Query Frequencies</h3>
          <span className="badge-pill" style={{ color: 'var(--color-on-dark)', backgroundColor: 'var(--color-surface-dark-elevated)', borderColor: 'rgba(255,255,255,0.1)' }}>
            Histogram View
          </span>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={summary.topQueries}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="query" stroke="#a09d96" />
            <YAxis allowDecimals={false} stroke="#a09d96" />
            <Tooltip
              contentStyle={{ backgroundColor: '#252320', borderColor: 'rgba(255,255,255,0.1)', color: '#faf9f5', borderRadius: '8px' }}
              itemStyle={{ color: '#cc785c' }}
            />
            <Bar dataKey="count" fill="#cc785c" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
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
