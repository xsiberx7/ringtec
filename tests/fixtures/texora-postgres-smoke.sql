-- Stage 602: live PostgreSQL smoke test fixture.
-- Executed after migrations 001-004. All fixture rows are rolled back.
BEGIN;
DO $$
DECLARE
  v_source_id BIGINT;
  v_content_id BIGINT;
  v_chunk_id BIGINT;
  v_count INTEGER;
  v_locator TEXT;
  v_publisher TEXT;
  v_future_content_id BIGINT;
  v_expired_content_id BIGINT;
BEGIN
  INSERT INTO knowledge_sources
    (source_key,title,publisher,source_type,version,published_at,source_url)
  VALUES
    ('texora-smoke-source','TEXORA smoke reference','TEXORA test publisher',
     'TEXTBOOK','1st edition',DATE '2026-01-15','https://example.org/texora-smoke')
  RETURNING id INTO v_source_id;

  INSERT INTO knowledge_contents
    (content_key,title,body,language,domain_id,content_type,review_status,
     rights_status,reviewer,reviewed_at,valid_from,valid_to,scope)
  VALUES
    ('texora-smoke-content','Cotton fibre reference','Cotton fibre educational smoke-test content.',
     'en','fiber','TECHNICAL_REFERENCE','REVIEWED','ORIGINAL',
     'automated-smoke-test',CURRENT_TIMESTAMP,CURRENT_DATE,CURRENT_DATE,'EDUCATIONAL_REFERENCE')
  RETURNING id INTO v_content_id;

  INSERT INTO knowledge_content_sources(content_id,source_id,source_location,accessed_at)
  VALUES(v_content_id,v_source_id,'Chapter 1, page 1',CURRENT_DATE);

  INSERT INTO knowledge_chunks
    (chunk_key,content_id,sequence_no,heading_path,chunk_text,language,
     source_anchor,revision,review_status,rights_status)
  VALUES
    ('texora-smoke-chunk',v_content_id,0,'["Fibres"]'::jsonb,
     'Cotton fibre is a natural textile fibre used in yarn production.',
     'en','Chapter 1, page 1',1,'REVIEWED','ORIGINAL')
  RETURNING id INTO v_chunk_id;

  INSERT INTO knowledge_search_documents
    (chunk_id,content_id,domain_id,language,title,heading_text,search_text)
  VALUES
    (v_chunk_id,v_content_id,'fiber','en','Cotton fibre reference',
     'Fibres','Cotton fibre natural textile fibre yarn production');

  SELECT count(*),max(src.source_location),max(src.publisher)
    INTO v_count,v_locator,v_publisher
  FROM eligible_knowledge_search_documents d
  JOIN knowledge_chunks c ON c.id=d.chunk_id
  JOIN LATERAL (
    SELECT s.id,s.title,s.publisher,s.version,s.published_at,s.source_url,cs.source_location
    FROM knowledge_content_sources cs
    JOIN knowledge_sources s ON s.id=cs.source_id
    WHERE cs.content_id=d.content_id
      AND s.usage_scope='EDUCATIONAL_REFERENCE'
      AND cs.source_location IS NOT NULL AND btrim(cs.source_location)<>''
    ORDER BY cs.accessed_at DESC NULLS LAST,s.id ASC
    LIMIT 1
  ) src ON TRUE
  WHERE d.chunk_id=v_chunk_id
    AND d.domain_id='fiber' AND d.language='en'
    AND d.search_vector @@ plainto_tsquery('simple','cotton');

  IF v_count <> 1 THEN
    RAISE EXCEPTION 'TEXORA smoke retrieval expected 1 row, got %',v_count;
  END IF;
  IF v_locator <> 'Chapter 1, page 1' OR v_publisher <> 'TEXORA test publisher' THEN
    RAISE EXCEPTION 'TEXORA source citation metadata mismatch';
  END IF;


  -- Inclusive validity boundary: the primary record is valid on both boundary dates.
  INSERT INTO knowledge_contents
    (content_key,title,body,language,domain_id,content_type,review_status,
     rights_status,reviewer,reviewed_at,valid_from,valid_to,scope)
  VALUES
    ('texora-future-content','Future textile reference','Not yet valid educational content.',
     'en','fiber','TECHNICAL_REFERENCE','REVIEWED','ORIGINAL',
     'automated-smoke-test',CURRENT_TIMESTAMP,CURRENT_DATE + 1,NULL,'EDUCATIONAL_REFERENCE')
  RETURNING id INTO v_future_content_id;

  INSERT INTO knowledge_chunks
    (chunk_key,content_id,sequence_no,heading_path,chunk_text,language,
     source_anchor,revision,review_status,rights_status)
  VALUES
    ('texora-future-chunk',v_future_content_id,0,'["Validity"]'::jsonb,
     'Future dated cotton fibre reference.','en','Validity test',1,'REVIEWED','ORIGINAL')
  RETURNING id INTO v_chunk_id;

  INSERT INTO knowledge_search_documents
    (chunk_id,content_id,domain_id,language,title,heading_text,search_text)
  VALUES
    (v_chunk_id,v_future_content_id,'fiber','en','Future textile reference',
     'Validity','future dated cotton fibre');

  INSERT INTO knowledge_contents
    (content_key,title,body,language,domain_id,content_type,review_status,
     rights_status,reviewer,reviewed_at,valid_from,valid_to,scope)
  VALUES
    ('texora-expired-content','Expired textile reference','Expired educational content.',
     'en','fiber','TECHNICAL_REFERENCE','REVIEWED','ORIGINAL',
     'automated-smoke-test',CURRENT_TIMESTAMP,NULL,CURRENT_DATE - 1,'EDUCATIONAL_REFERENCE')
  RETURNING id INTO v_expired_content_id;

  INSERT INTO knowledge_chunks
    (chunk_key,content_id,sequence_no,heading_path,chunk_text,language,
     source_anchor,revision,review_status,rights_status)
  VALUES
    ('texora-expired-chunk',v_expired_content_id,0,'["Validity"]'::jsonb,
     'Expired cotton fibre reference.','en','Validity test',1,'REVIEWED','ORIGINAL')
  RETURNING id INTO v_chunk_id;

  INSERT INTO knowledge_search_documents
    (chunk_id,content_id,domain_id,language,title,heading_text,search_text)
  VALUES
    (v_chunk_id,v_expired_content_id,'fiber','en','Expired textile reference',
     'Validity','expired cotton fibre');

  SELECT count(*) INTO v_count
  FROM eligible_knowledge_search_documents
  WHERE content_id=v_future_content_id;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Future-dated knowledge leaked into eligible search view';
  END IF;

  SELECT count(*) INTO v_count
  FROM eligible_knowledge_search_documents
  WHERE content_id=v_expired_content_id;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Expired knowledge leaked into eligible search view';
  END IF;

  UPDATE knowledge_chunks SET review_status='UNREVIEWED' WHERE chunk_key='texora-smoke-chunk';
  SELECT count(*) INTO v_count FROM eligible_knowledge_search_documents
  WHERE chunk_id=(SELECT id FROM knowledge_chunks WHERE chunk_key='texora-smoke-chunk');
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Unreviewed chunk leaked into eligible search view';
  END IF;
END $$;
ROLLBACK;
