"""
GCP RAG reference service — DRAFT, NOT PUBLISHED.

Reference engineering for the architecture shown on the AI Application
Engineering page: BigQuery-backed retrieval with permission filtering at the
query level, and Gemini answering under an enforced citation contract.

No credentials live in this file. Configuration is environment-based and
validated at start-up. No benchmark, cost or accuracy figures are claimed.
"""

from __future__ import annotations

import json
import logging
import os
from contextlib import asynccontextmanager
from dataclasses import dataclass, field

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

LOG = logging.getLogger("marafis.rag")
logging.basicConfig(level=os.environ.get("LOG_LEVEL", "INFO"))


# ── Configuration ────────────────────────────────────────────────────────────
@dataclass(frozen=True)
class Config:
    project: str
    dataset: str
    table: str
    location: str
    model_id: str
    embedding_model: str
    top_k: int
    max_answer_chars: int

    @staticmethod
    def from_env() -> "Config":
        def required(name: str) -> str:
            value = os.environ.get(name, "").strip()
            if not value:
                raise ConfigError(f"{name} is required")
            return value

        def positive_int(name: str, default: int) -> int:
            raw = os.environ.get(name, str(default)).strip()
            try:
                value = int(raw)
            except ValueError as error:
                raise ConfigError(f"{name} must be an integer, got {raw!r}") from error
            if value <= 0:
                raise ConfigError(f"{name} must be greater than zero")
            return value

        return Config(
            project=required("GOOGLE_CLOUD_PROJECT"),
            dataset=os.environ.get("BQ_DATASET", "ai_reference").strip(),
            table=os.environ.get("BQ_TABLE", "chunks").strip(),
            location=os.environ.get("VERTEX_LOCATION", "europe-west4").strip(),
            model_id=os.environ.get("MODEL_ID", "gemini-2.0-flash").strip(),
            embedding_model=os.environ.get(
                "EMBEDDING_MODEL", "text-embedding-004"
            ).strip(),
            top_k=positive_int("TOP_K", 6),
            max_answer_chars=positive_int("MAX_ANSWER_CHARS", 4000),
        )


class ConfigError(RuntimeError):
    """Raised when the environment is not usable; surfaced without secrets."""


@dataclass
class Clients:
    """Lazily constructed GCP clients (kept out of import time)."""

    bigquery: object | None = None
    embedder: object | None = None
    model: object | None = None
    warnings: list[str] = field(default_factory=list)


def build_clients(config: Config) -> Clients:
    clients = Clients()

    from google.cloud import bigquery  # imported lazily
    import vertexai
    from vertexai.language_models import TextEmbeddingModel
    from vertexai.generative_models import GenerativeModel

    vertexai.init(project=config.project, location=config.location)
    clients.bigquery = bigquery.Client(project=config.project)
    clients.embedder = TextEmbeddingModel.from_pretrained(config.embedding_model)
    clients.model = GenerativeModel(config.model_id)
    return clients


# ── Retrieval ────────────────────────────────────────────────────────────────
RETRIEVAL_SQL = """
SELECT
  base.chunk_id       AS chunk_id,
  base.document_uri   AS document_uri,
  base.content        AS content,
  distance
FROM VECTOR_SEARCH(
  TABLE `{project}.{dataset}.{table}`,
  'embedding',
  (SELECT @query_embedding AS embedding),
  top_k => @top_k,
  distance_type => 'COSINE'
)
WHERE base.tenant_id = @tenant_id
  AND (
    ARRAY_LENGTH(base.allowed_groups) = 0
    OR EXISTS (
      SELECT 1 FROM UNNEST(@user_groups) AS g
      WHERE g IN UNNEST(base.allowed_groups)
    )
  )
ORDER BY distance
LIMIT @top_k
"""


class RetrievalError(RuntimeError):
    """BigQuery retrieval failed."""


def embed_question(clients: Clients, question: str) -> list[float]:
    if clients.embedder is None:
        raise ConfigError("embedding client is not initialised")
    vectors = clients.embedder.get_embeddings([question])
    if not vectors:
        raise RetrievalError("embedding model returned no vectors")
    return list(vectors[0].values)


def retrieve(
    clients: Clients, config: Config, question: str, tenant_id: str, user_groups: list[str]
) -> list[dict]:
    if clients.bigquery is None:
        raise ConfigError("BigQuery client is not initialised")

    from google.cloud import bigquery

    query = RETRIEVAL_SQL.format(
        project=config.project, dataset=config.dataset, table=config.table
    )
    job_config = bigquery.QueryJobConfig(
        query_parameters=[
            bigquery.ArrayQueryParameter("query_embedding", "FLOAT64", embed_question(clients, question)),
            bigquery.ScalarQueryParameter("top_k", "INT64", config.top_k),
            bigquery.ScalarQueryParameter("tenant_id", "STRING", tenant_id),
            bigquery.ArrayQueryParameter("user_groups", "STRING", user_groups),
        ]
    )
    try:
        rows = list(clients.bigquery.query(query, job_config=job_config).result())
    except Exception as error:  # noqa: BLE001 - surfaced as a domain error
        LOG.exception("retrieval failed")
        raise RetrievalError("retrieval failed") from error

    return [
        {
            "chunk_id": row["chunk_id"],
            "document_uri": row["document_uri"],
            "content": row["content"],
            "distance": float(row["distance"]),
        }
        for row in rows
    ]


# ── Generation ───────────────────────────────────────────────────────────────
ANSWER_INSTRUCTION = """You answer only from the numbered sources.
Return JSON: {"answer": string, "cited_ids": string[]}.
Every claim must be supported by a cited source id. If the sources do not
support an answer, return {"answer": "", "cited_ids": []}.
Do not use outside knowledge."""


class GenerationError(RuntimeError):
    """Gemini returned an unusable answer."""


def build_prompt(question: str, chunks: list[dict]) -> str:
    sources = "\n\n".join(
        f"[{chunk['chunk_id']}] ({chunk['document_uri']})\n{chunk['content']}"
        for chunk in chunks
    )
    return f"{ANSWER_INSTRUCTION}\n\nSources:\n{sources}\n\nQuestion: {question}"


def generate(clients: Clients, config: Config, question: str, chunks: list[dict]) -> tuple[str, list[dict]]:
    if clients.model is None:
        raise ConfigError("generation model is not initialised")

    from vertexai.generative_models import GenerationConfig

    try:
        response = clients.model.generate_content(
            build_prompt(question, chunks),
            generation_config=GenerationConfig(
                temperature=0.0,
                max_output_tokens=1024,
                response_mime_type="application/json",
            ),
        )
        raw = (response.text or "").strip()
    except Exception as error:  # noqa: BLE001
        LOG.exception("generation failed")
        raise GenerationError("generation failed") from error

    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError as error:
        raise GenerationError("model did not return valid JSON") from error

    answer = (parsed.get("answer") or "").strip()[: config.max_answer_chars]
    cited_ids = parsed.get("cited_ids") or []

    known = {chunk["chunk_id"]: chunk for chunk in chunks}
    citations = [
        {"chunk_id": chunk_id, "document_uri": known[chunk_id]["document_uri"]}
        for chunk_id in cited_ids
        if chunk_id in known
    ]
    return answer, citations


# ── HTTP surface ─────────────────────────────────────────────────────────────
class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=2000)
    tenant_id: str = Field(min_length=1, max_length=64)
    user_groups: list[str] = Field(default_factory=list)


class Citation(BaseModel):
    chunk_id: str
    document_uri: str


class AskResponse(BaseModel):
    answer: str
    citations: list[Citation]
    refused: bool = False


REFUSAL = "I could not find supporting sources for that question in the indexed content."

_state: dict[str, object] = {}


def initialise() -> None:
    """Validate configuration and build GCP clients once, at start-up."""
    try:
        config = Config.from_env()
    except ConfigError as error:
        # The service still starts so /health can report the problem.
        _state["config_error"] = str(error)
        LOG.error("configuration invalid: %s", error)
        return

    _state["config"] = config
    try:
        _state["clients"] = build_clients(config)
    except Exception as error:  # noqa: BLE001
        _state["client_error"] = str(error)
        LOG.exception("GCP clients could not be initialised")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    initialise()
    yield


app = FastAPI(title="Marafis RAG reference", version="0.2.0-draft", lifespan=lifespan)


@app.get("/health")
def health() -> dict:
    config = _state.get("config")
    return {
        "status": "ok" if config and "client_error" not in _state else "degraded",
        "model": getattr(config, "model_id", None),
        "location": getattr(config, "location", None),
        "configuration_error": _state.get("config_error"),
        "dependency_error": _state.get("client_error"),
    }


@app.post("/ask", response_model=AskResponse)
def ask(request: AskRequest) -> AskResponse:
    if "config_error" in _state or "config" not in _state:
        raise HTTPException(status_code=503, detail="service is not configured")
    if "clients" not in _state:
        raise HTTPException(status_code=503, detail="GCP dependencies are unavailable")

    config: Config = _state["config"]  # type: ignore[assignment]
    clients: Clients = _state["clients"]  # type: ignore[assignment]

    try:
        chunks = retrieve(clients, config, request.question, request.tenant_id, request.user_groups)
    except RetrievalError:
        raise HTTPException(status_code=502, detail="retrieval failed")

    if not chunks:
        # Refusing is a designed outcome, not a failure.
        return AskResponse(answer=REFUSAL, citations=[], refused=True)

    try:
        answer, citations = generate(clients, config, request.question, chunks)
    except GenerationError:
        raise HTTPException(status_code=502, detail="generation failed")

    if not answer or not citations:
        # No citations means the answer is not grounded; refuse rather than guess.
        return AskResponse(answer=REFUSAL, citations=[], refused=True)

    return AskResponse(answer=answer, citations=citations, refused=False)


if __name__ == "__main__":
    # Configuration check without GCP access: safe to run anywhere.
    try:
        resolved = Config.from_env()
    except ConfigError as error:
        print(f"configuration INVALID: {error}")
        raise SystemExit(1)
    print("configuration OK")
    print(f"  project={resolved.project} dataset={resolved.dataset} table={resolved.table}")
    print(f"  location={resolved.location} model={resolved.model_id} top_k={resolved.top_k}")
