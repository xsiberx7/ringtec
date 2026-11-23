-- Stage 592: bilingual textile terminology and synonym mapping.
-- Synonyms are query expansion aids; they do not assert equivalence of technical specifications.
CREATE TABLE IF NOT EXISTS knowledge_term_groups (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  term_key VARCHAR(128) NOT NULL UNIQUE,
  domain_id VARCHAR(64),
  canonical_term_tr VARCHAR(320) NOT NULL,
  canonical_term_en VARCHAR(320) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS knowledge_term_variants (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  group_id BIGINT NOT NULL REFERENCES knowledge_term_groups(id) ON DELETE CASCADE,
  variant VARCHAR(320) NOT NULL,
  language VARCHAR(12) NOT NULL CHECK (language IN ('tr','en','mixed')),
  variant_kind VARCHAR(24) NOT NULL DEFAULT 'SYNONYM' CHECK (variant_kind IN ('SYNONYM','ABBREVIATION','ALTERNATE_SPELLING')),
  UNIQUE(group_id, variant, language)
);
CREATE INDEX IF NOT EXISTS idx_knowledge_term_variants_variant ON knowledge_term_variants(lower(variant));
CREATE INDEX IF NOT EXISTS idx_knowledge_term_groups_domain ON knowledge_term_groups(domain_id);
