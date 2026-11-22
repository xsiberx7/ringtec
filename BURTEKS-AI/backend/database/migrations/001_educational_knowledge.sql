-- PostgreSQL migration: educational technical knowledge registry.
-- This schema stores reference material only; it is not a factory operations database.

CREATE TABLE IF NOT EXISTS knowledge_sources (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_key VARCHAR(64) NOT NULL UNIQUE,
  title VARCHAR(240) NOT NULL,
  publisher VARCHAR(160) NOT NULL,
  source_type VARCHAR(32) NOT NULL CHECK (
    source_type IN ('STANDARD', 'MANUFACTURER_DOCUMENT', 'TEXTBOOK', 'RESEARCH', 'INTERNAL_TRAINING', 'OTHER')
  ),
  version VARCHAR(80),
  published_at DATE,
  source_url TEXT CHECK (
    source_url IS NULL OR source_url ~* '^https?://'
  ),
  usage_scope VARCHAR(32) NOT NULL DEFAULT 'EDUCATIONAL_REFERENCE'
    CHECK (usage_scope = 'EDUCATIONAL_REFERENCE'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS technical_claims (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  claim_key VARCHAR(64) NOT NULL UNIQUE,
  subject_type VARCHAR(32) NOT NULL CHECK (
    subject_type IN ('TEXTILE_PROCESS', 'MATERIAL', 'MACHINE_FAMILY', 'MACHINE_COMPONENT', 'FORMULA', 'TEST_METHOD')
  ),
  subject_key VARCHAR(64) NOT NULL,
  claim_type VARCHAR(32) NOT NULL CHECK (
    claim_type IN ('DEFINITION', 'PROPERTY', 'PARAMETER', 'PROCESS_EXPLANATION', 'SAFETY_NOTE', 'MAINTENANCE_REFERENCE')
  ),
  statement VARCHAR(2000) NOT NULL,
  review_status VARCHAR(16) NOT NULL DEFAULT 'UNVERIFIED'
    CHECK (review_status IN ('UNVERIFIED', 'REVIEWED', 'REJECTED')),
  confidence VARCHAR(8) NOT NULL DEFAULT 'LOW'
    CHECK (confidence IN ('LOW', 'MEDIUM', 'HIGH')),
  reviewed_by VARCHAR(120),
  reviewed_at DATE,
  valid_from DATE,
  valid_to DATE,
  usage_scope VARCHAR(32) NOT NULL DEFAULT 'EDUCATIONAL_REFERENCE'
    CHECK (usage_scope = 'EDUCATIONAL_REFERENCE'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (valid_from IS NULL OR valid_to IS NULL OR valid_to >= valid_from),
  CHECK (
    (review_status = 'REVIEWED' AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    OR
    (review_status <> 'REVIEWED' AND reviewed_by IS NULL AND reviewed_at IS NULL)
  )
);

CREATE TABLE IF NOT EXISTS technical_claim_sources (
  claim_id BIGINT NOT NULL REFERENCES technical_claims(id) ON DELETE CASCADE,
  source_id BIGINT NOT NULL REFERENCES knowledge_sources(id) ON DELETE RESTRICT,
  PRIMARY KEY (claim_id, source_id)
);

CREATE INDEX IF NOT EXISTS idx_technical_claims_subject
  ON technical_claims (subject_type, subject_key);

CREATE INDEX IF NOT EXISTS idx_technical_claims_review
  ON technical_claims (review_status, confidence);

CREATE INDEX IF NOT EXISTS idx_knowledge_sources_type
  ON knowledge_sources (source_type);
