-- Stage 607: preserve source editions and the exact citations attached to each content revision.
-- Educational references only; this is provenance history, not an operational records system.

ALTER TABLE knowledge_sources
  ADD COLUMN IF NOT EXISTS revision INTEGER NOT NULL DEFAULT 1 CHECK (revision > 0);

CREATE TABLE IF NOT EXISTS knowledge_source_revision_history (
  source_id BIGINT NOT NULL REFERENCES knowledge_sources(id) ON DELETE RESTRICT,
  revision INTEGER NOT NULL CHECK (revision > 0),
  source_key VARCHAR(64) NOT NULL,
  title VARCHAR(240) NOT NULL,
  publisher VARCHAR(160) NOT NULL,
  source_type VARCHAR(32) NOT NULL,
  version VARCHAR(80),
  published_at DATE,
  source_url TEXT,
  usage_scope VARCHAR(32) NOT NULL,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (source_id, revision)
);

INSERT INTO knowledge_source_revision_history
  (source_id,revision,source_key,title,publisher,source_type,version,
   published_at,source_url,usage_scope)
SELECT id,revision,source_key,title,publisher,source_type,version,
       published_at,source_url,usage_scope
FROM knowledge_sources
ON CONFLICT (source_id,revision) DO NOTHING;

CREATE OR REPLACE FUNCTION texora_preserve_source_revision()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  metadata_changed BOOLEAN;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.revision < OLD.revision OR NEW.revision > OLD.revision + 1 THEN
      RAISE EXCEPTION 'Source revision must advance by exactly one';
    END IF;

    metadata_changed :=
      ROW(NEW.source_key,NEW.title,NEW.publisher,NEW.source_type,NEW.version,
          NEW.published_at,NEW.source_url,NEW.usage_scope)
      IS DISTINCT FROM
      ROW(OLD.source_key,OLD.title,OLD.publisher,OLD.source_type,OLD.version,
          OLD.published_at,OLD.source_url,OLD.usage_scope);

    IF metadata_changed AND NEW.revision <> OLD.revision + 1 THEN
      RAISE EXCEPTION 'Source metadata changes require a new source revision';
    END IF;

    IF NEW.revision = OLD.revision + 1 THEN
      INSERT INTO knowledge_source_revision_history
        (source_id,revision,source_key,title,publisher,source_type,version,
         published_at,source_url,usage_scope)
      VALUES
        (OLD.id,OLD.revision,OLD.source_key,OLD.title,OLD.publisher,
         OLD.source_type,OLD.version,OLD.published_at,OLD.source_url,OLD.usage_scope)
      ON CONFLICT (source_id,revision) DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION texora_record_current_source_revision()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO knowledge_source_revision_history
    (source_id,revision,source_key,title,publisher,source_type,version,
     published_at,source_url,usage_scope)
  VALUES
    (NEW.id,NEW.revision,NEW.source_key,NEW.title,NEW.publisher,
     NEW.source_type,NEW.version,NEW.published_at,NEW.source_url,NEW.usage_scope)
  ON CONFLICT (source_id,revision) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_texora_preserve_source_revision ON knowledge_sources;
CREATE TRIGGER trg_texora_preserve_source_revision
BEFORE UPDATE ON knowledge_sources
FOR EACH ROW EXECUTE FUNCTION texora_preserve_source_revision();

DROP TRIGGER IF EXISTS trg_texora_record_current_source_revision ON knowledge_sources;
CREATE TRIGGER trg_texora_record_current_source_revision
AFTER INSERT OR UPDATE ON knowledge_sources
FOR EACH ROW EXECUTE FUNCTION texora_record_current_source_revision();

CREATE TABLE IF NOT EXISTS knowledge_content_revision_sources (
  content_id BIGINT NOT NULL,
  content_revision INTEGER NOT NULL CHECK (content_revision > 0),
  source_id BIGINT NOT NULL,
  source_revision INTEGER NOT NULL CHECK (source_revision > 0),
  source_key VARCHAR(64) NOT NULL,
  title VARCHAR(240) NOT NULL,
  publisher VARCHAR(160) NOT NULL,
  source_type VARCHAR(32) NOT NULL,
  version VARCHAR(80),
  published_at DATE,
  source_url TEXT,
  usage_scope VARCHAR(32) NOT NULL,
  source_location VARCHAR(320),
  accessed_at DATE,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (content_id,content_revision,source_id),
  FOREIGN KEY (content_id,content_revision)
    REFERENCES knowledge_content_revision_history(content_id,revision)
    ON DELETE RESTRICT,
  FOREIGN KEY (source_id,source_revision)
    REFERENCES knowledge_source_revision_history(source_id,revision)
    ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_knowledge_content_revision_sources_source
  ON knowledge_content_revision_sources(source_id,source_revision);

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

    INSERT INTO knowledge_content_revision_sources (
      content_id,content_revision,source_id,source_revision,source_key,title,
      publisher,source_type,version,published_at,source_url,usage_scope,
      source_location,accessed_at
    )
    SELECT OLD.id,OLD.revision,s.id,s.revision,s.source_key,s.title,
           s.publisher,s.source_type,s.version,s.published_at,s.source_url,
           s.usage_scope,cs.source_location,cs.accessed_at
    FROM knowledge_content_sources cs
    JOIN knowledge_sources s ON s.id=cs.source_id
    JOIN knowledge_source_revision_history sr
      ON sr.source_id=s.id AND sr.revision=s.revision
    WHERE cs.content_id=OLD.id
    ON CONFLICT (content_id,content_revision,source_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- Revision snapshots are append-only: historical evidence must not be rewritten.
CREATE OR REPLACE FUNCTION texora_reject_history_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'TEXORA revision history is immutable';
END;
$$;

DROP TRIGGER IF EXISTS trg_texora_content_revision_history_immutable
  ON knowledge_content_revision_history;
CREATE TRIGGER trg_texora_content_revision_history_immutable
BEFORE UPDATE OR DELETE ON knowledge_content_revision_history
FOR EACH ROW EXECUTE FUNCTION texora_reject_history_mutation();

DROP TRIGGER IF EXISTS trg_texora_source_revision_history_immutable
  ON knowledge_source_revision_history;
CREATE TRIGGER trg_texora_source_revision_history_immutable
BEFORE UPDATE OR DELETE ON knowledge_source_revision_history
FOR EACH ROW EXECUTE FUNCTION texora_reject_history_mutation();

DROP TRIGGER IF EXISTS trg_texora_content_revision_sources_immutable
  ON knowledge_content_revision_sources;
CREATE TRIGGER trg_texora_content_revision_sources_immutable
BEFORE UPDATE OR DELETE ON knowledge_content_revision_sources
FOR EACH ROW EXECUTE FUNCTION texora_reject_history_mutation();

-- Citation links may be edited only after the content revision has advanced.
CREATE OR REPLACE FUNCTION texora_require_new_revision_for_source_links()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  target_content_id BIGINT;
  current_revision INTEGER;
  latest_snapshot_revision INTEGER;
BEGIN
  target_content_id := CASE WHEN TG_OP='DELETE' THEN OLD.content_id ELSE NEW.content_id END;
  SELECT revision INTO current_revision
  FROM knowledge_contents WHERE id=target_content_id;
  IF NOT FOUND THEN
    RETURN CASE WHEN TG_OP='DELETE' THEN OLD ELSE NEW END;
  END IF;

  SELECT max(revision) INTO latest_snapshot_revision
  FROM knowledge_content_revision_history
  WHERE content_id=target_content_id;

  IF latest_snapshot_revision IS NOT NULL
     AND current_revision <= latest_snapshot_revision THEN
    RAISE EXCEPTION 'Citation changes require a new content revision';
  END IF;

  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_texora_require_revision_for_source_links
  ON knowledge_content_sources;
CREATE TRIGGER trg_texora_require_revision_for_source_links
BEFORE INSERT OR UPDATE OR DELETE ON knowledge_content_sources
FOR EACH ROW EXECUTE FUNCTION texora_require_new_revision_for_source_links();
