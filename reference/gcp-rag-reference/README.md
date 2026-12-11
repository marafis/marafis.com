# GCP RAG reference implementation — DRAFT, NOT PUBLISHED

> **Status:** reference engineering prepared for review. **Unlinked and unpublished.**
> Not client work. No benchmark, cost or accuracy figures are claimed anywhere.
> **It has not been executed against a live GCP project in this repository's
> environment** — see *Limitations* for exactly what is and is not verified.

A minimal service that demonstrates the reference architecture shown on the
**AI Application Engineering** page:

```
documents ──► ingest.py ──► BigQuery (chunks + embeddings + allowed_groups)
                                   │
question ──► POST /ask ──► Vertex AI embedding ──► VECTOR_SEARCH
                                   │                    │
                                   │             permission + tenant filter
                                   ▼                    │
                            Gemini (JSON answer + cited ids) ◄┘
                                   │
                         citations verified against retrieved chunks
```

## Files

| File | Purpose |
|---|---|
| `main.py` | Cloud Run service: `POST /ask`, `GET /health`; config validation, retrieval, grounded generation |
| `ingest.py` | Chunk, embed and load local `.txt`/`.md` documents into BigQuery |
| `schema.sql` | Chunk table, vector index |
| `infra/main.tf` | Terraform sketch: dataset, table, service account, IAM, Cloud Run |
| `requirements.txt` | Runtime dependencies |

## Configuration

All configuration is environment-based. **No credentials are stored in this
repository**; Application Default Credentials are used.

| Variable | Required | Default | Meaning |
|---|---|---|---|
| `GOOGLE_CLOUD_PROJECT` | yes | — | GCP project id |
| `BQ_DATASET` | no | `ai_reference` | dataset |
| `BQ_TABLE` | no | `chunks` | chunk table |
| `VERTEX_LOCATION` | no | `europe-west4` | Vertex AI region |
| `MODEL_ID` | no | `gemini-2.0-flash` | generation model |
| `EMBEDDING_MODEL` | no | `text-embedding-004` | embedding model |
| `TOP_K` | no | `6` | retrieved chunks |
| `MAX_ANSWER_CHARS` | no | `4000` | answer truncation guard |
| `LOG_LEVEL` | no | `INFO` | logging |

Validate configuration without touching GCP:

```bash
GOOGLE_CLOUD_PROJECT=my-project python main.py
# configuration OK
#   project=my-project dataset=ai_reference table=chunks
```

## Setup

```bash
# 1. APIs
gcloud services enable aiplatform.googleapis.com bigquery.googleapis.com \
  run.googleapis.com cloudbuild.googleapis.com

# 2. Schema
bq mk --dataset "$GOOGLE_CLOUD_PROJECT:ai_reference"
sed "s/@PROJECT/$GOOGLE_CLOUD_PROJECT/g; s/@DATASET/ai_reference/g" schema.sql | bq query --use_legacy_sql=false

# 3. Ingest
pip install -r requirements.txt
GOOGLE_CLOUD_PROJECT=my-project python ingest.py --source ./documents --tenant acme

# 4. Run
docker build -t rag-reference . && docker run -p 8080:8080 -e GOOGLE_CLOUD_PROJECT=my-project rag-reference
curl -s localhost:8080/ask -H 'content-type: application/json' \
  -d '{"question":"What is our refund policy?","tenant_id":"acme","user_groups":["support"]}'
```

### Required IAM roles (service account)

| Role | Used for |
|---|---|
| `roles/aiplatform.user` | Vertex AI embeddings and Gemini generation |
| `roles/bigquery.dataViewer` | reading the chunk table |
| `roles/bigquery.jobUser` | running the retrieval query |
| `roles/bigquery.dataEditor` | **ingest only** (writes rows) |

Grant `roles/logging.logWriter` for Cloud Logging. Apply least privilege: the
serving identity does not need `dataEditor`.

## Retrieval and generation flow

1. `POST /ask` validates the request body (question, tenant, optional groups).
2. The question is embedded with the configured Vertex AI embedding model.
3. `VECTOR_SEARCH` runs over the chunk table, filtered by `tenant_id` **and**
   `allowed_groups` in the same query — an unauthorised chunk never reaches the
   model, so access control cannot be talked around by a prompt.
4. If retrieval returns nothing, the service **refuses** with a fixed sentence
   rather than answering from parametric memory.
5. Gemini is asked for strict JSON: `{"answer": ..., "cited_ids": [...]}`, with
   an instruction to return an empty answer when the sources do not support one.
6. Cited ids are resolved against the retrieved set. Unknown ids are dropped,
   and an answer with no valid citations is replaced by the refusal path.
7. The response carries `answer`, `citations[]` and a `refused` flag.

Failure handling: retrieval and generation errors become `502`; unconfigured or
unavailable dependencies become `503` with the reason on `/health`; no stack
traces or credentials are returned to callers.

## Limitations (what is *not* verified)

- **Not executed against a live GCP project here.** No credentials, project or
  network access were available in this environment. The code is written against
  current, supported APIs (`google-cloud-bigquery`, `google-cloud-aiplatform`)
  and is intended to run when configured, but that has not been demonstrated.
- `VECTOR_SEARCH` filter semantics: filtering on base-table columns after
  `VECTOR_SEARCH` is expected to work, but should be validated against the
  deployed schema and index before relying on it for access control.
- `schema.sql` uses `CREATE VECTOR INDEX IF NOT EXISTS`; index availability
  depends on table size and region — BigQuery may serve the query without it.
- Chunking is deliberately simple (character windows on paragraph boundaries).
  It is a reference, not a tuned ingestion pipeline.
- No evaluation harness yet: `evals/` is the next increment, and any quality
  claim would have to come from running it on real data.
- No retries, rate limiting, multi-region failover or cost controls beyond
  `TOP_K` and answer truncation. This is **not** production-hardened, and the
  README does not claim that it is.

## Before this could be published

1. Run it end-to-end in a real project and record the *actual* results.
2. Add `evals/` with a question set and a pass/fail gate.
3. Have the owner review every claim, then decide whether to publish.
