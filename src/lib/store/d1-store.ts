import type { ApplicationStore } from "./types";

/**
 * D1 adapter stub — ready once Founder creates the D1 database and sets
 * `database_id` in wrangler.jsonc + binds `DB` at deploy time.
 *
 * NO deploy / NO secret minting in LICH30 soft-machine scope.
 */
export type D1Like = {
  prepare: (query: string) => {
    bind: (...values: unknown[]) => {
      run: () => Promise<unknown>;
      all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>;
    };
    all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>;
    run: () => Promise<unknown>;
  };
};

export function createD1Store(_db: D1Like | null | undefined): ApplicationStore {
  if (!_db) {
    return {
      backend: "d1",
      async listApplications() {
        throw new Error(
          "D1 store not configured: missing DB binding / database_id (Founder action)."
        );
      },
      async createApplication() {
        throw new Error(
          "D1 store not configured: missing DB binding / database_id (Founder action)."
        );
      },
      async appendAuditEvent() {
        throw new Error(
          "D1 store not configured: missing DB binding / database_id (Founder action)."
        );
      },
    };
  }

  const db = _db;

  return {
    backend: "d1",

    async listApplications() {
      const { results } = await db
        .prepare(
          "SELECT application_id AS applicationId, payload_json, created_at AS createdAt FROM applications ORDER BY created_at DESC"
        )
        .all<{ applicationId: string; payload_json: string; createdAt: string }>();

      return results.map((row) => {
        const payload = JSON.parse(row.payload_json) as Record<string, unknown>;
        return {
          ...payload,
          applicationId: row.applicationId,
          createdAt: row.createdAt,
        };
      });
    },

    async createApplication(application) {
      await db
        .prepare(
          "INSERT INTO applications (application_id, payload_json, created_at) VALUES (?, ?, ?)"
        )
        .bind(
          application.applicationId,
          JSON.stringify(application),
          application.createdAt
        )
        .run();
    },

    async appendAuditEvent(event) {
      const timestamp = event.timestamp ?? new Date().toISOString();
      await db
        .prepare(
          "INSERT INTO audit_events (event_name, payload_json, created_at) VALUES (?, ?, ?)"
        )
        .bind(String(event.event ?? "unknown"), JSON.stringify({ ...event, timestamp }), timestamp)
        .run();
    },
  };
}
