-- Stage 606: immutable snapshots for educational knowledge revisions.
-- Current search results must match the current content revision; prior snapshots remain auditable.

CREATE TABLE IF NOT EXISTS knowledge_content_revision_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  content_id BIGINT NOT NULL REFERENCES knowledge_contents(id) ON DELETE RESTRICT,
  content_key VARCHAR(96) NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  title VARCHAR(320) NOT NULL,
  body TEXT NOT NULL,
  language VARCHAR(12) NOT NULL,
  domain_id VARCHAR(64) NOT NULL,
  subdomain_ids JSONB NOT NULL CHECK (jsonb_typeof(subdomain_ids) = 'array'),
  tags JSONB NOT NULL CHECK (jsonb_typeof(tags) = 'array'),
  skill_level VARCHAR(16) NOT NULL,
  content_type VARCHAR(32) NOT NULL,
  review_status VARCHAR(16) NOT NULL,
  rights_status VARCHAR(24) NOT NULL,
  reviewer VARCHAR(160),
  reviewed_at TIMESTAMPTZ,
  valid_from DATE,
  valid_to DATE,
  scope VARCHAR(32) NOT NULL,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (content_id, revision)
);

CREATE INDEX IF NOT EXISTS idx_knowledge_revision_history_content
  ON knowledge_content_revision_history(content_id, revision DESC);

CREATE OR REPLACE FUNCTION texora_capture_knowledge_revision()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  content_changed BOOLEAN;
BEGIN
  IF NEW.revision < OLD.revision OR NEW.revision > OLD.revision + 1 THEN
    RAISE EXCEPTION 'Knowledge revision must advance by exactly one';
  END IF;

  content_changed :=
    ROW(NEW.title, NEW.body, NEW.language, NEW.domain_id, NEW.subdomain_ids,
        NEW.tags, NEW.skill_level, NEW.content_type, NEW.rights_status,
        NEW.valid_from, NEW.valid_to, NEW.scope)
    IS DISTINCT FROM
    ROW(OLD.title, OLD.body, OLD.language, OLD.domain_id, OLD.subdomain_ids,
        OLD.tags, OLD.skill_level, OLD.content_type, OLD.rights_status,
        OLD.valid_from, OLD.valid_to, OLD.scope);

  IF content_changed AND NEW.revision <> OLD.revision + 1 THEN
    RAISE EXCEPTION 'Content changes require a new knowledge revision';
  END IF;

  IF NEW.revision = OLD.revision + 1 THEN
    INSERT INTO knowledge_content_revision_history (
      content_id, content_key, revision, title, body, language, domain_id,
      subdomain_ids, tags, skill_level, content_type, review_status,
      rights_status, reviewer, reviewed_at, valid_from, valid_to, scope
    ) VALUES (
      OLD.id, OLD.content_key, OLD.revision, OLD.title, OLD.body, OLD.language,
      OLD.domain_id, OLD.subdomain_ids, OLD.tags, OLD.skill_level,
      OLD.content_type, OLD.review_status, OLD.rights_status, OLD.reviewer,
      OLD.reviewed_at, OLD.valid_from, OLD.valid_to, OLD.scope
    )
    ON CONFLICT (content_id, revision) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_texora_capture_knowledge_revision ON knowledge_contents;
CREATE TRIGGER trg_texora_capture_knowledge_revision
BEFORE UPDATE ON knowledge_contents
FOR EACH ROW
EXECUTE FUNCTION texora_capture_knowledge_revision();
