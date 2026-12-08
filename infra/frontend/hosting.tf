resource "google_firebase_hosting_site" "frontend" {
  provider = google-beta

  project = var.project_id
  site_id = var.hosting_site_id
}