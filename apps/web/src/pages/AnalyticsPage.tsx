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
        <span className="badge-green">SYSTEM TELEMETRY</span>
        <h1 style={{ marginTop: '0.5rem' }}>Search Analytics &amp; Metrics</h1>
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
          <span className="badge-pill" style={{ color: 'var(--color-on-dark)', backgroundColor: '#001E2B', borderColor: 'rgba(255,255,255,0.1)' }}>
            Histogram View
          </span>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={summary.topQueries}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="query" stroke="#a09d96" />
            <YAxis allowDecimals={false} stroke="#a09d96" />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(80, 171, 118, 0.12)' }} />
            <Bar dataKey="count" fill="#50ab76" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (active && payload && payload.length > 0 && payload[0]) {
    const item = payload[0];
    return (
      <div
        style={{
          backgroundColor: '#001E2B',
          border: '1.5px solid #50ab76',
          borderRadius: '10px',
          padding: '10px 16px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.4)',
          fontFamily: 'var(--font-sans)',
        }}
      >
        <div style={{ color: '#50ab76', fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>
          q="{label}"
        </div>
        <div style={{ color: '#FFFFFF', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#50ab76' }} />
          <span>Total Volume: <strong style={{ color: '#50ab76' }}>{item.value}</strong></span>
        </div>
      </div>
    );
  }
  return null;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-card">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
