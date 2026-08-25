import { useState, type FormEvent } from 'react';
import * as api from '../api/endpoints.js';

interface UploadFormProps {
  onUploaded: () => void;
}

export function UploadForm({ onUploaded }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<'idle' | 'uploading' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    if (!file) return;

    setStatus('uploading');
    setError(null);
    try {
      await api.uploadDocument(file, category || undefined);
      setFile(null);
      setCategory('');
      setStatus('idle');
      onUploaded();
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Upload failed');
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Select Document File</label>
        <input
          type="file"
          className="form-input"
          style={{ paddingTop: '8px' }}
          accept=".txt,.md,.json,.csv,.pdf,.docx"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
          <span className="badge-pill" style={{ fontSize: '0.7rem' }}>.PDF</span>
          <span className="badge-pill" style={{ fontSize: '0.7rem' }}>.DOCX</span>
          <span className="badge-pill" style={{ fontSize: '0.7rem' }}>.TXT</span>
          <span className="badge-pill" style={{ fontSize: '0.7rem' }}>.MD</span>
          <span className="badge-pill" style={{ fontSize: '0.7rem' }}>.CSV</span>
          <span className="badge-pill" style={{ fontSize: '0.7rem' }}>.JSON</span>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Category / Tag (Optional)</label>
        <input
          type="text"
          className="form-input"
          placeholder="e.g. Engineering, Research, Legal"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
      </div>

      <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }} disabled={!file || status === 'uploading'}>
        {status === 'uploading' ? 'Parsing & Indexing...' : 'Upload & Index Document'}
      </button>

      {error && <p className="error-text">{error}</p>}
    </form>
  );
}
