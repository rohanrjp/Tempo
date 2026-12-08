resource "google_project_service" "deployment_apis" {
  provider = google-beta
  project  = var.project_id

  for_each = toset([
    "iam.googleapis.com",
    "iamcredentials.googleapis.com",
    "sts.googleapis.com",
    "firebasehosting.googleapis.com",
  ])

  service            = each.value
  disable_on_destroy = false
}

resource "google_service_account" "github_deploy" {
  provider = google-beta
  project  = var.project_id

  account_id   = "github-hosting-deploy"
  display_name = "GitHub Firebase Hosting deployment"

  depends_on = [google_project_service.deployment_apis]
}

resource "google_project_iam_member" "hosting_permissions" {
  provider = google-beta
  project  = var.project_id

  for_each = toset([
    "roles/firebasehosting.admin",
    "roles/serviceusage.apiKeysViewer",
  ])

  role   = each.value
  member = "serviceAccount:${google_service_account.github_deploy.email}"
}

resource "google_iam_workload_identity_pool" "github" {
  provider = google-beta
  project  = var.project_id

  workload_identity_pool_id = "github-actions"
  display_name              = "GitHub Actions"

  depends_on = [google_project_service.deployment_apis]
}

resource "google_iam_workload_identity_pool_provider" "github" {
  provider = google-beta
  project  = var.project_id

  workload_identity_pool_id = (
    google_iam_workload_identity_pool.github.workload_identity_pool_id
  )
  workload_identity_pool_provider_id = "tempo-main"

  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.repository" = "assertion.repository"
    "attribute.ref"        = "assertion.ref"
  }

  attribute_condition = join(" && ", [
    "assertion.repository == 'rohanrjp/Tempo'",
    "assertion.ref == 'refs/heads/main'",
    "assertion.event_name == 'push'",
  ])

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account_iam_member" "github_impersonation" {
  provider = google-beta

  service_account_id = google_service_account.github_deploy.name
  role               = "roles/iam.workloadIdentityUser"

  member = join("", [
    "principalSet://iam.googleapis.com/",
    google_iam_workload_identity_pool.github.name,
    "/attribute.repository/rohanrjp/Tempo",
  ])
}