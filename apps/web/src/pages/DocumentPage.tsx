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

  if (error) return <p className="error">{error}</p>;
  if (!document) return <p>Loading...</p>;

  return (
    <div className="document-page">
      <h1>{document.filename}</h1>
      <dl>
        <dt>Status</dt>
        <dd>{document.status}</dd>
        <dt>Content type</dt>
        <dd>{document.contentType}</dd>
        <dt>Size</dt>
        <dd>{document.size.toLocaleString()} bytes</dd>
        <dt>Category</dt>
        <dd>{document.category ?? '—'}</dd>
        <dt>Uploaded</dt>
        <dd>{new Date(document.createdAt).toLocaleString()}</dd>
      </dl>
      <button type="button" onClick={handleDelete} className="danger">
        Delete document
      </button>

      <h2>Related documents</h2>
      {related.length === 0 ? (
        <p className="empty-state">No related documents found.</p>
      ) : (
        <ul>
          {related.map((doc) => (
            <li key={doc.id}>
              <Link to={`/documents/${doc.id}`}>{doc.filename}</Link>
              <span className="relationship"> ({doc.relationship})</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
