import { useState } from 'react';
import { UploadForm } from '../components/UploadForm.js';

export function UploadPage() {
  const [justUploaded, setJustUploaded] = useState(false);

  return (
    <div className="upload-page">
      <h1>Upload a document</h1>
      <UploadForm onUploaded={() => setJustUploaded(true)} />
      <p className="hint">Supported formats: TXT, Markdown, JSON, CSV, PDF, DOCX.</p>
      {justUploaded && <p className="success">Uploaded successfully. Indexing will complete shortly.</p>}
    </div>
  );
}
