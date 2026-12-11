# GCP RAG reference — infrastructure sketch (DRAFT, NOT PUBLISHED)
# Illustrative only; review before applying. No secrets are declared here.

variable "project" { type = string }
variable "region" {
  type    = string
  default = "europe-west4"
}

provider "google" {
  project = var.project
  region  = var.region
}

resource "google_bigquery_dataset" "ai_reference" {
  dataset_id  = "ai_reference"
  location    = var.region
  description = "RAG reference: chunk store for retrieval"
}

resource "google_bigquery_table" "chunks" {
  dataset_id          = google_bigquery_dataset.ai_reference.dataset_id
  table_id            = "chunks"
  deletion_protection = true

  schema = jsonencode([
    { name = "chunk_id", type = "STRING", mode = "REQUIRED" },
    { name = "tenant_id", type = "STRING", mode = "REQUIRED" },
    { name = "document_uri", type = "STRING", mode = "REQUIRED" },
    { name = "content", type = "STRING", mode = "REQUIRED" },
    { name = "allowed_groups", type = "STRING", mode = "REPEATED" },
    { name = "embedding", type = "FLOAT64", mode = "REPEATED" },
  ])
}

resource "google_service_account" "rag_runtime" {
  account_id   = "rag-reference-runtime"
  display_name = "RAG reference runtime"
}

# Serving identity: read/query only. Ingestion uses a separate identity with
# dataEditor. Keep the two apart so the service cannot mutate its own corpus.
resource "google_project_iam_member" "runtime" {
  for_each = toset([
    "roles/aiplatform.user",
    "roles/bigquery.dataViewer",
    "roles/bigquery.jobUser",
    "roles/logging.logWriter",
  ])

  project = var.project
  role    = each.value
  member  = "serviceAccount:${google_service_account.rag_runtime.email}"
}

resource "google_cloud_run_v2_service" "rag" {
  name     = "rag-reference"
  location = var.region

  template {
    service_account = google_service_account.rag_runtime.email

    containers {
      image = "REGION-docker.pkg.dev/PROJECT/repo/rag-reference:latest"

      env {
        name  = "GOOGLE_CLOUD_PROJECT"
        value = var.project
      }
      env {
        name  = "VERTEX_LOCATION"
        value = var.region
      }

      ports { container_port = 8080 }
    }
  }
}
