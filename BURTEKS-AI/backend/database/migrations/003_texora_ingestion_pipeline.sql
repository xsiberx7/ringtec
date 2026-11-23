-- Stage 590: governed document ingestion and review pipeline metadata.
-- This stores educational document-processing jobs only, never factory operational records.

CREATE TABLE IF NOT EXISTS knowledge_ingestion_jobs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_key VARCHAR(128) NOT NULL UNIQUE,
  source_id BIGINT REFERENCES knowledge_sources(id) ON DELETE RESTRICT,
  submitted_source_uri TEXT,
  storage_object_key VARCHAR(512),
  media_type VARCHAR(128),
  original_filename VARCHAR(255),
  checksum_sha256 CHAR(64),
  status VARCHAR(24) NOT NULL DEFAULT 'QUEUED'
    CHECK (status IN ('QUEUED','PROCESSING','EXTRACTED','VALIDATING','READY_FOR_REVIEW','PUBLISHED','FAILED','CANCELLED')),
  processing_stage VARCHAR(32)
    CHECK (processing_stage IS NULL OR processing_stage IN ('UPLOAD_CHECK','EXTRACT','NORMALIZE','CHUNK','METADATA','RIGHTS_CHECK','VALIDATION')),
  language_hint VARCHAR(12),
  detected_language VARCHAR(12),
  page_count INTEGER CHECK (page_count IS NULL OR page_count >= 0),
  extracted_text_bytes BIGINT CHECK (extracted_text_bytes IS NULL OR extracted_text_bytes >= 0),
  error_code VARCHAR(80),
  error_message_safe VARCHAR(500),
  submitted_by VARCHAR(160),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS knowledge_ingestion_reviews (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_id BIGINT NOT NULL REFERENCES knowledge_ingestion_jobs(id) ON DELETE CASCADE,
  reviewer VARCHAR(160) NOT NULL,
  decision VARCHAR(24) NOT NULL CHECK (decision IN ('APPROVED','REJECTED','NEEDS_CHANGES')),
  rights_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  technical_review_required BOOLEAN NOT NULL DEFAULT TRUE,
  review_notes VARCHAR(2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (decision <> 'APPROVED' OR rights_confirmed = TRUE)
);

CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_status_created
  ON knowledge_ingestion_jobs(status, created_at);
CREATE INDEX IF NOT EXISTS idx_ingestion_jobs_checksum
  ON knowledge_ingestion_jobs(checksum_sha256);
CREATE INDEX IF NOT EXISTS idx_ingestion_reviews_job
  ON knowledge_ingestion_reviews(job_id, created_at);

-- Extraction and parsing must not publish directly; publication requires review.
