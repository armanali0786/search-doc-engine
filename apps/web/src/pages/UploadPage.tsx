import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadForm } from '../components/UploadForm.js';

export function UploadPage() {
  const navigate = useNavigate();
  const [successMsg, setSuccessMsg] = useState(false);

  function handleUploaded(): void {
    setSuccessMsg(true);
    setTimeout(() => {
      navigate('/');
    }, 1200);
  }

  return (
    <div className="container-editorial">
      <div className="upload-card">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span className="badge-coral">DOCUMENT INGESTION</span>
          <h1 style={{ marginTop: '0.5rem', fontSize: '2.5rem' }}>Upload Document</h1>
          <p className="text-muted">
            Uploaded files are parsed into tokens and instantly mapped into the Inverted Index and Trie autocomplete structures.
          </p>
        </div>

        {successMsg && (
          <div style={{ padding: '1rem', backgroundColor: '#d1fae5', color: '#065f46', borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: '1.5rem' }}>
            ✓ Document uploaded & indexed successfully! Redirecting to search...
          </div>
        )}

        <UploadForm onUploaded={handleUploaded} />
      </div>
    </div>
  );
}
