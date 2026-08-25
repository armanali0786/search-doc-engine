CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size BIGINT NOT NULL,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'UPLOADING' CHECK (
    status IN ('UPLOADING', 'INDEXING', 'READY', 'FAILED', 'DELETING', 'DELETED')
  ),
  checksum TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_documents_owner ON documents(owner_id);
CREATE INDEX idx_documents_status ON documents(status);

CREATE TABLE document_content (
  document_id UUID PRIMARY KEY REFERENCES documents(id) ON DELETE CASCADE,
  extracted_text TEXT NOT NULL,
  tokens TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE document_relations (
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  related_document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL CHECK (
    relationship IN ('shared_keywords', 'reference', 'link', 'category', 'project')
  ),
  PRIMARY KEY (document_id, related_document_id, relationship)
);

CREATE TABLE search_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  query TEXT NOT NULL,
  executed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  took_ms INTEGER NOT NULL,
  result_count INTEGER NOT NULL,
  cache_hit BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX idx_search_history_executed_at ON search_history(executed_at);
