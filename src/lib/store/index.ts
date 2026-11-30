import { createD1Store, type D1Like } from "./d1-store";
import { createFsJsonStore } from "./fs-store";
import type { ApplicationStore } from "./types";

export type { ApplicationRecord, ApplicationStore, AuditEvent } from "./types";
export { createD1Store, createFsJsonStore };

/**
 * Storage selector:
 * - `APPLICATION_STORE=d1` → D1 adapter (requires Founder database_id + DB binding)
 * - default → fs JSON (local / transitional)
 *
 * Soft-machine default stays fs-json until Founder provisions D1.
 */
export function getApplicationStore(): ApplicationStore {
  const mode = (process.env.APPLICATION_STORE || "fs-json").toLowerCase();
  if (mode !== "d1") {
    return createFsJsonStore();
  }

  try {
    // Lazy require keeps Node smoke tests free of OpenNext runtime.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getCloudflareContext } = require("@opennextjs/cloudflare") as {
      getCloudflareContext: () => { env?: { DB?: D1Like } };
    };
    const db = getCloudflareContext()?.env?.DB;
    return createD1Store(db);
  } catch {
    return createD1Store(null);
  }
}
