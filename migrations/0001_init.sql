-- Cham Om Dalat — D1 schema stub (LICH30)
-- Apply after Founder creates D1 database and sets wrangler database_id.
-- wrangler d1 execute cham-omdalat --file=./migrations/0001_init.sql

CREATE TABLE IF NOT EXISTS applications (
  application_id TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_applications_created_at
  ON applications (created_at);

CREATE TABLE IF NOT EXISTS audit_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_name TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_events_created_at
  ON audit_events (created_at);
