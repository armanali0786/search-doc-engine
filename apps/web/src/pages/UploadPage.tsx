import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DocumentMetadata } from '@doc-engine/shared';
import * as api from '../api/endpoints.js';
import { UploadForm } from '../components/UploadForm.js';

export function UploadPage() {
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);

  async function fetchDocuments() {
    try {
      setLoading(true);
      const docs = await api.listDocuments();
      setDocuments(docs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchDocuments();
  }, []);

  function handleUploaded(): void {
    setSuccessMsg(true);
    void fetchDocuments();
    setTimeout(() => {
      setSuccessMsg(false);
    }, 3000);
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Are you sure you want to delete this document from the search index?')) return;
    try {
      await api.deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete document');
    }
  }

  function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  }

  return (
    <div className="container-editorial" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Upload Header Section */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <span className="badge-coral">DOCUMENT INGESTION &amp; COLLECTION</span>
        <h1 style={{ marginTop: '0.5rem', fontSize: '2.5rem' }}>Upload &amp; Manage Documents</h1>
        <p className="text-muted" style={{ maxWidth: '650px', margin: '0 auto' }}>
          Uploaded files are tokenized, parsed, and immediately indexed into our in-memory Inverted Index and Trie structure.
        </p>
      </div>

      {successMsg && (
        <div style={{ padding: '1rem', backgroundColor: '#d1fae5', color: '#065f46', borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: '2rem', border: '1px solid #a7f3d0' }}>
          ✓ Document uploaded &amp; indexed successfully! Added to your collection below.
        </div>
      )}

      {/* Upload Form Card */}
      <div className="upload-card" style={{ marginBottom: '3.5rem' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', color: '#141413' }}>➕ Upload New File</h3>
        <UploadForm onUploaded={handleUploaded} />
      </div>

      {/* My Uploaded Documents Collection Section */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', color: '#141413' }}>📁 My Uploaded Documents</h2>
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>
              All documents currently active in your search index collection.
            </p>
          </div>
          <span className="badge-pill" style={{ fontFamily: 'var(--font-mono)' }}>
            Total Documents: <strong>{documents.length}</strong>
          </span>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#71717a' }}>
            Loading document collection...
          </div>
        ) : error ? (
          <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: 'var(--radius-md)' }}>
            {error}
          </div>
        ) : documents.length === 0 ? (
          <div style={{ padding: '3rem 1.5rem', backgroundColor: '#ffffff', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📄</div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No documents uploaded yet</h3>
            <p className="text-muted" style={{ fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
              Upload your first PDF, DOCX, CSV, or Text file above to start indexing and searching.
            </p>
          </div>
        ) : (
          <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#faf9f5', borderBottom: '1px solid var(--color-border)', color: '#71717a', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '12px 16px' }}>Document Name</th>
                  <th style={{ padding: '12px 16px' }}>Category</th>
                  <th style={{ padding: '12px 16px' }}>Size</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px' }}>Uploaded</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} style={{ borderBottom: '1px solid var(--color-border)', transition: 'background-color 0.15s ease' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600 }}>
                      <Link to={`/documents/${doc.id}`} style={{ color: '#141413', textDecoration: 'none' }}>
                        📄 {doc.filename}
                      </Link>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className="badge-pill" style={{ fontSize: '0.75rem' }}>
                        {doc.category || 'General'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', color: '#52524e' }}>
                      {formatBytes(doc.size)}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          padding: '3px 8px',
                          borderRadius: '12px',
                          fontWeight: 700,
                          backgroundColor: doc.status === 'READY' ? '#ecfdf5' : '#fff7ed',
                          color: doc.status === 'READY' ? '#047857' : '#c2410c',
                        }}
                      >
                        ● {doc.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#71717a', fontSize: '0.85rem' }}>
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <Link
                          to={`/documents/${doc.id}`}
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(doc.id)}
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            backgroundColor: '#fee2e2',
                            color: '#991b1b',
                            border: '1px solid #fca5a5',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            fontWeight: 600,
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
