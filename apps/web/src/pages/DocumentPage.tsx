import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { DocumentMetadata, RelatedDocument } from '@doc-engine/shared';
import * as api from '../api/endpoints.js';

export function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [document, setDocument] = useState<DocumentMetadata | null>(null);
  const [related, setRelated] = useState<RelatedDocument[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.getDocument(id).then(setDocument).catch((err) => setError(err.message));
    api
      .relatedDocuments(id)
      .then((res) => setRelated(res.related))
      .catch(() => setRelated([]));
  }, [id]);

  async function handleDelete(): Promise<void> {
    if (!id) return;
    await api.deleteDocument(id);
    navigate('/');
  }

  if (error) return (
    <div className="container-editorial">
      <div style={{ padding: '2rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: 'var(--radius-lg)' }}>
        Error loading document: {error}
      </div>
    </div>
  );

  if (!document) return (
    <div className="container-editorial" style={{ textAlign: 'center', padding: '5rem' }}>
      <p className="text-muted" style={{ fontStyle: 'italic' }}>Loading document metadata...</p>
    </div>
  );

  return (
    <div className="container-editorial">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" className="text-muted" style={{ textDecoration: 'none', fontSize: '0.9rem' }}>
          ← Back to Search
        </Link>
      </div>

      <div className="document-detail-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span className="badge-coral">DOCUMENT INSPECTOR</span>
            <h1 style={{ marginTop: '0.5rem', marginBottom: '0.25rem' }}>{document.filename}</h1>
            <span className="badge-pill">ID: {document.id}</span>
          </div>

          <button type="button" onClick={handleDelete} className="btn-danger">
            Delete Document
          </button>
        </div>

        <dl className="meta-grid">
          <div className="meta-item">
            <dt>Indexing Status</dt>
            <dd>
              <span className="badge-pill" style={{ backgroundColor: '#d1fae5', color: '#065f46', borderColor: '#a7f3d0' }}>
                {document.status}
              </span>
            </dd>
          </div>
          <div className="meta-item">
            <dt>MIME / Content Type</dt>
            <dd className="text-mono">{document.contentType}</dd>
          </div>
          <div className="meta-item">
            <dt>File Size</dt>
            <dd>{document.size.toLocaleString()} bytes</dd>
          </div>
          <div className="meta-item">
            <dt>Category</dt>
            <dd>{document.category ?? 'Uncategorized'}</dd>
          </div>
          <div className="meta-item">
            <dt>Uploaded Timestamp</dt>
            <dd>{new Date(document.createdAt).toLocaleString()}</dd>
          </div>
          <div className="meta-item">
            <dt>Document Version</dt>
            <dd>v{document.version}</dd>
          </div>
        </dl>
      </div>

      {/* Related Documents Graph Section */}
      <div className="feature-card" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <span className="badge-coral">GRAPH TRAVERSAL</span>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Related Documents (BFS/DFS Traversal)</h2>
        </div>

        {related.length === 0 ? (
          <p className="text-muted" style={{ fontStyle: 'italic', margin: 0 }}>
            No related documents discovered via shared keywords or graph references.
          </p>
        ) : (
          <div className="results-grid" style={{ marginTop: '1rem' }}>
            {related.map((doc) => (
              <div key={doc.id} className="result-card" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to={`/documents/${doc.id}`} className="result-title" style={{ fontSize: '1.1rem' }}>
                  {doc.filename}
                </Link>
                <span className="badge-pill" style={{ color: 'var(--color-primary)', backgroundColor: 'var(--color-surface-soft)' }}>
                  Relationship: {doc.relationship}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
