-- Stage 589: canonical TEXORA AI knowledge-store schema.
-- Educational/reference content only. Derived indexes may be rebuilt.

CREATE TABLE IF NOT EXISTS knowledge_contents (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  content_key VARCHAR(96) NOT NULL UNIQUE,
  title VARCHAR(320) NOT NULL,
  body TEXT NOT NULL,
  language VARCHAR(12) NOT NULL DEFAULT 'tr',
  domain_id VARCHAR(64) NOT NULL,
  subdomain_ids JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(subdomain_ids) = 'array'),
  tags JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(tags) = 'array'),
  skill_level VARCHAR(16) NOT NULL DEFAULT 'ALL' CHECK (skill_level IN ('BEGINNER','INTERMEDIATE','ADVANCED','ALL')),
  content_type VARCHAR(32) NOT NULL CHECK (content_type IN ('LESSON','GLOSSARY','TECHNICAL_REFERENCE','FORMULA_EXPLANATION','TEST_METHOD_OVERVIEW','SIMULATION','FAQ')),
  review_status VARCHAR(16) NOT NULL DEFAULT 'UNREVIEWED' CHECK (review_status IN ('DRAFT','UNREVIEWED','REVIEWED','REJECTED','EXPIRED')),
  rights_status VARCHAR(24) NOT NULL CHECK (rights_status IN ('ORIGINAL','LICENSED','PERMITTED_REFERENCE','REVIEW_REQUIRED')),
  revision INTEGER NOT NULL DEFAULT 1 CHECK (revision > 0),
  reviewer VARCHAR(160),
  reviewed_at TIMESTAMPTZ,
  valid_from DATE,
  valid_to DATE,
  scope VARCHAR(32) NOT NULL DEFAULT 'EDUCATIONAL_REFERENCE' CHECK (scope = 'EDUCATIONAL_REFERENCE'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (valid_from IS NULL OR valid_to IS NULL OR valid_to >= valid_from),
  CHECK ((review_status = 'REVIEWED' AND reviewer IS NOT NULL AND reviewed_at IS NOT NULL) OR review_status <> 'REVIEWED')
);

CREATE TABLE IF NOT EXISTS knowledge_content_sources (
  content_id BIGINT NOT NULL REFERENCES knowledge_contents(id) ON DELETE CASCADE,
  source_id BIGINT NOT NULL REFERENCES knowledge_sources(id) ON DELETE RESTRICT,
  source_location VARCHAR(320),
  accessed_at DATE,
  PRIMARY KEY (content_id, source_id)
);

CREATE TABLE IF NOT EXISTS knowledge_chunks (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chunk_key VARCHAR(128) NOT NULL UNIQUE,
  content_id BIGINT NOT NULL REFERENCES knowledge_contents(id) ON DELETE CASCADE,
  sequence_no INTEGER NOT NULL CHECK (sequence_no >= 0),
  heading_path JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(heading_path) = 'array'),
  chunk_text TEXT NOT NULL,
  language VARCHAR(12) NOT NULL,
  source_anchor VARCHAR(320),
  revision INTEGER NOT NULL CHECK (revision > 0),
  review_status VARCHAR(16) NOT NULL CHECK (review_status IN ('DRAFT','UNREVIEWED','REVIEWED','REJECTED','EXPIRED')),
  rights_status VARCHAR(24) NOT NULL CHECK (rights_status IN ('ORIGINAL','LICENSED','PERMITTED_REFERENCE','REVIEW_REQUIRED')),
  index_version VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(content_id, sequence_no, revision)
);

CREATE TABLE IF NOT EXISTS knowledge_relations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  from_content_id BIGINT NOT NULL REFERENCES knowledge_contents(id) ON DELETE CASCADE,
  to_content_id BIGINT NOT NULL REFERENCES knowledge_contents(id) ON DELETE CASCADE,
  relation_type VARCHAR(32) NOT NULL CHECK (relation_type IN ('PREREQUISITE','RELATED','EXPLAINS','FORMULA_FOR','APPLIES_TO','CONTRASTS_WITH')),
  note VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (from_content_id <> to_content_id),
  UNIQUE(from_content_id, to_content_id, relation_type)
);

CREATE TABLE IF NOT EXISTS knowledge_gaps (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  gap_key VARCHAR(128) NOT NULL UNIQUE,
  domain_id VARCHAR(64),
  query_text TEXT NOT NULL,
  normalized_topic VARCHAR(320),
  gap_reason VARCHAR(32) NOT NULL CHECK (gap_reason IN ('NO_RESULTS','WEAK_RESULTS','OUTDATED_CONTENT','SOURCE_NEEDED','REVIEW_NEEDED')),
  status VARCHAR(16) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','TRIAGED','CONTENT_IN_PROGRESS','RESOLVED','DISMISSED')),
  occurrence_count INTEGER NOT NULL DEFAULT 1 CHECK (occurrence_count > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_knowledge_contents_domain_review ON knowledge_contents(domain_id, review_status);
CREATE INDEX IF NOT EXISTS idx_knowledge_contents_type_level ON knowledge_contents(content_type, skill_level);
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_content_revision ON knowledge_chunks(content_id, revision);
CREATE INDEX IF NOT EXISTS idx_knowledge_relations_from ON knowledge_relations(from_content_id, relation_type);
CREATE INDEX IF NOT EXISTS idx_knowledge_gaps_status_domain ON knowledge_gaps(status, domain_id);
