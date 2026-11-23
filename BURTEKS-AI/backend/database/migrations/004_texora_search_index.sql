-- Stage 591: searchable knowledge index foundations.
-- Lexical index uses PostgreSQL simple configuration for portability.
-- Embedding storage is intentionally separate until pgvector is provisioned.

CREATE TABLE IF NOT EXISTS knowledge_search_documents (
  chunk_id BIGINT PRIMARY KEY REFERENCES knowledge_chunks(id) ON DELETE CASCADE,
  content_id BIGINT NOT NULL REFERENCES knowledge_contents(id) ON DELETE CASCADE,
  domain_id VARCHAR(64) NOT NULL,
  language VARCHAR(12) NOT NULL,
  title TEXT NOT NULL,
  heading_text TEXT,
  search_text TEXT NOT NULL,
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('simple', coalesce(title,'')), 'A') ||
    setweight(to_tsvector('simple', coalesce(heading_text,'')), 'B') ||
    setweight(to_tsvector('simple', coalesce(search_text,'')), 'C')
  ) STORED,
  index_revision INTEGER NOT NULL DEFAULT 1 CHECK (index_revision > 0),
  indexed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_knowledge_search_vector ON knowledge_search_documents USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_knowledge_search_domain_language ON knowledge_search_documents(domain_id, language);
CREATE INDEX IF NOT EXISTS idx_knowledge_search_content ON knowledge_search_documents(content_id);

CREATE OR REPLACE VIEW eligible_knowledge_search_documents AS
SELECT d.chunk_id, d.content_id, d.domain_id, d.language, d.title,
       d.heading_text, d.search_text, d.search_vector, d.index_revision
FROM knowledge_search_documents d
JOIN knowledge_chunks c ON c.id = d.chunk_id
JOIN knowledge_contents k ON k.id = d.content_id
WHERE c.revision = k.revision
  AND c.review_status = 'REVIEWED'
  AND k.review_status = 'REVIEWED'
  AND c.rights_status IN ('ORIGINAL','LICENSED','PERMITTED_REFERENCE')
  AND k.rights_status IN ('ORIGINAL','LICENSED','PERMITTED_REFERENCE')
  AND k.scope = 'EDUCATIONAL_REFERENCE'
  AND (k.valid_from IS NULL OR k.valid_from <= CURRENT_DATE)
  AND (k.valid_to IS NULL OR k.valid_to >= CURRENT_DATE);
