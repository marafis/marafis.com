-- GCP RAG reference service — BigQuery schema (DRAFT, NOT PUBLISHED)
-- Replace @PROJECT, @DATASET with your values (or apply through Terraform).

-- 1. Chunk store with embeddings and a permission filter column.
CREATE TABLE IF NOT EXISTS `@PROJECT.@DATASET.chunks`
(
  chunk_id        STRING    NOT NULL OPTIONS(description="stable hash of tenant|uri|index|content"),
  tenant_id       STRING    NOT NULL OPTIONS(description="row-level tenant boundary"),
  document_uri    STRING    NOT NULL,
  content         STRING    NOT NULL,
  allowed_groups  ARRAY<STRING> OPTIONS(description="empty = visible to all tenant users"),
  embedding       ARRAY<FLOAT64> OPTIONS(description="Vertex AI text embedding")
)
PARTITION BY RANGE_BUCKET(ABS(FARM_FINGERPRINT(chunk_id)), GENERATE_ARRAY(0, 10000, 100))
CLUSTER BY tenant_id;

-- 2. Vector index used by VECTOR_SEARCH.
CREATE OR REPLACE VECTOR INDEX IF NOT EXISTS `chunks_embedding_index`
ON `@PROJECT.@DATASET.chunks`(embedding)
OPTIONS(distance_type = 'COSINE', index_type = 'IVF');

-- 3. Sanity check: how much is indexed per tenant.
-- SELECT tenant_id, COUNT(*) AS chunks FROM `@PROJECT.@DATASET.chunks` GROUP BY tenant_id;
