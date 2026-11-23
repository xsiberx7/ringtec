-- Stage 608: identify every educational knowledge revision affected by a source edition change.
-- This is a review queue for reference quality, not a factory operations workflow.

CREATE TABLE IF NOT EXISTS knowledge_source_revision_impacts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_id BIGINT NOT NULL REFERENCES knowledge_sources(id) ON DELETE RESTRICT,
  previous_source_revision INTEGER NOT NULL CHECK (previous_source_revision > 0),
  current_source_revision INTEGER NOT NULL CHECK (current_source_revision > previous_source_revision),
  content_id BIGINT NOT NULL REFERENCES knowledge_contents(id) ON DELETE RESTRICT,
  content_revision INTEGER NOT NULL CHECK (content_revision > 0),
  previous_version VARCHAR(80),
  current_version VARCHAR(80),
  impact_reason VARCHAR(40) NOT NULL DEFAULT 'SOURCE_REVISION_UPDATED'
    CHECK (impact_reason = 'SOURCE_REVISION_UPDATED'),
  review_status VARCHAR(20) NOT NULL DEFAULT 'OPEN'
    CHECK (review_status IN ('OPEN','REVIEWED','NOT_APPLICABLE')),
  reviewed_by VARCHAR(160),
  reviewed_at TIMESTAMPTZ,
  resolution_note VARCHAR(1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(source_id,previous_source_revision,current_source_revision,content_id,content_revision),
  FOREIGN KEY (source_id,previous_source_revision)
    REFERENCES knowledge_source_revision_history(source_id,revision) ON DELETE RESTRICT,
  FOREIGN KEY (source_id,current_source_revision)
    REFERENCES knowledge_source_revision_history(source_id,revision) ON DELETE RESTRICT,
  CHECK (
    (review_status='OPEN' AND reviewed_by IS NULL AND reviewed_at IS NULL AND resolution_note IS NULL)
    OR
    (review_status IN ('REVIEWED','NOT_APPLICABLE')
      AND reviewed_by IS NOT NULL AND btrim(reviewed_by)<>''
      AND reviewed_at IS NOT NULL
      AND resolution_note IS NOT NULL AND btrim(resolution_note)<>'')
  )
);

CREATE INDEX IF NOT EXISTS idx_knowledge_source_impacts_open
  ON knowledge_source_revision_impacts(review_status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_knowledge_source_impacts_content
  ON knowledge_source_revision_impacts(content_id,content_revision);

CREATE OR REPLACE FUNCTION texora_track_source_revision_impacts()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.revision = OLD.revision + 1 THEN
    WITH affected_content AS (
      SELECT c.id AS content_id,c.revision AS content_revision
      FROM knowledge_content_sources cs
      JOIN knowledge_contents c ON c.id=cs.content_id
      WHERE cs.source_id=OLD.id
      UNION
      SELECT crs.content_id,crs.content_revision
      FROM knowledge_content_revision_sources crs
      WHERE crs.source_id=OLD.id
        AND crs.source_revision=OLD.revision
    )
    INSERT INTO knowledge_source_revision_impacts (
      source_id,previous_source_revision,current_source_revision,
      content_id,content_revision,previous_version,current_version
    )
    SELECT OLD.id,OLD.revision,NEW.revision,a.content_id,a.content_revision,
           OLD.version,NEW.version
    FROM affected_content a
    ON CONFLICT (
      source_id,previous_source_revision,current_source_revision,
      content_id,content_revision
    ) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_texora_track_source_revision_impacts ON knowledge_sources;
CREATE TRIGGER trg_texora_track_source_revision_impacts
AFTER UPDATE ON knowledge_sources
FOR EACH ROW
WHEN (NEW.revision = OLD.revision + 1)
EXECUTE FUNCTION texora_track_source_revision_impacts();

CREATE OR REPLACE VIEW open_knowledge_source_revision_impacts AS
SELECT i.id,i.source_id,i.previous_source_revision,i.current_source_revision,
       i.content_id,i.content_revision,i.previous_version,i.current_version,
       i.impact_reason,i.review_status,i.created_at,
       c.content_key,c.title AS current_content_title,c.revision AS current_content_revision
FROM knowledge_source_revision_impacts i
JOIN knowledge_contents c ON c.id=i.content_id
WHERE i.review_status='OPEN';
