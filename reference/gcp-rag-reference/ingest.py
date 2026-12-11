"""
Ingestion for the GCP RAG reference service — DRAFT, NOT PUBLISHED.

Reads local documents, chunks them, embeds them with Vertex AI text embeddings
and writes rows to BigQuery. Idempotent per (tenant_id, chunk_id): re-running
replaces existing rows rather than duplicating them.

Usage:
    python ingest.py --source ./documents --tenant acme

Documents are plain .txt or .md files. No credentials are read from this file;
Application Default Credentials are used.
"""

from __future__ import annotations

import argparse
import hashlib
import os
import sys
from pathlib import Path

CHUNK_CHARS = 1200
CHUNK_OVERLAP = 150
MAX_CHARS_PER_REQUEST = 200


def chunk_text(text: str, size: int = CHUNK_CHARS, overlap: int = CHUNK_OVERLAP) -> list[str]:
    """Split text into overlapping chunks on paragraph-ish boundaries."""
    normalised = "\n".join(line.strip() for line in text.splitlines() if line.strip())
    if not normalised:
        return []

    chunks: list[str] = []
    start = 0
    while start < len(normalised):
        end = min(start + size, len(normalised))
        if end < len(normalised):
            boundary = normalised.rfind("\n", start, end)
            if boundary > start + size // 2:
                end = boundary
        chunks.append(normalised[start:end].strip())
        if end >= len(normalised):
            break
        start = max(end - overlap, start + 1)
    return [chunk for chunk in chunks if chunk]


def chunk_id(tenant: str, document_uri: str, index: int, content: str) -> str:
    digest = hashlib.sha256(f"{tenant}|{document_uri}|{index}|{content}".encode()).hexdigest()
    return digest[:32]


def collect_documents(source: Path) -> list[Path]:
    if not source.exists():
        raise SystemExit(f"source directory not found: {source}")
    files = sorted(
        path for path in source.rglob("*") if path.suffix.lower() in {".txt", ".md"}
    )
    if not files:
        raise SystemExit(f"no .txt or .md files found under {source}")
    return files


def main() -> int:
    parser = argparse.ArgumentParser(description="Embed local documents into BigQuery")
    parser.add_argument("--source", required=True, help="directory of .txt/.md documents")
    parser.add_argument("--tenant", required=True, help="tenant id for row-level filtering")
    parser.add_argument(
        "--groups",
        default="",
        help="comma-separated groups allowed to retrieve these chunks (empty = all)",
    )
    args = parser.parse_args()

    project = os.environ.get("GOOGLE_CLOUD_PROJECT", "").strip()
    if not project:
        raise SystemExit("GOOGLE_CLOUD_PROJECT is required")

    dataset = os.environ.get("BQ_DATASET", "ai_reference")
    table = os.environ.get("BQ_TABLE", "chunks")
    location = os.environ.get("VERTEX_LOCATION", "europe-west4")
    embedding_model = os.environ.get("EMBEDDING_MODEL", "text-embedding-004")

    from google.cloud import bigquery
    import vertexai
    from vertexai.language_models import TextEmbeddingModel

    vertexai.init(project=project, location=location)
    model = TextEmbeddingModel.from_pretrained(embedding_model)
    client = bigquery.Client(project=project)

    allowed_groups = [group.strip() for group in args.groups.split(",") if group.strip()]
    rows: list[dict] = []
    source = Path(args.source)

    for path in collect_documents(source):
        text = path.read_text(encoding="utf-8", errors="replace")
        document_uri = path.as_posix()
        for index, chunk in enumerate(chunk_text(text)):
            rows.append(
                {
                    "chunk_id": chunk_id(args.tenant, document_uri, index, chunk),
                    "tenant_id": args.tenant,
                    "document_uri": document_uri,
                    "content": chunk,
                    "allowed_groups": allowed_groups,
                }
            )

    if not rows:
        print("no chunks produced")
        return 1

    print(f"embedding {len(rows)} chunks from {source}")
    for offset in range(0, len(rows), MAX_CHARS_PER_REQUEST):
        batch = rows[offset : offset + MAX_CHARS_PER_REQUEST]
        embeddings = model.get_embeddings([row["content"] for row in batch])
        if len(embeddings) != len(batch):
            raise SystemExit("embedding count did not match chunk count")
        for row, embedding in zip(batch, embeddings):
            row["embedding"] = list(embedding.values)

    destination = f"{project}.{dataset}.{table}"
    errors = client.insert_rows_json(destination, rows)
    if errors:
        print(f"BigQuery rejected {len(errors)} rows; first: {errors[0]}", file=sys.stderr)
        return 1

    print(f"inserted {len(rows)} chunks into {destination}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
