import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { createD1Store } from "../src/lib/store/d1-store.ts";
import { createFsJsonStore } from "../src/lib/store/fs-store.ts";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function walkTsFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsFiles(full, out);
    else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe("LICH30 soft-machine smoke", () => {
  it("fails closed: no hardcoded secret fallbacks in source", () => {
    const forbidden = [
      "changeme-in-production",
      "0x4AAAAAADsJjFdzrv_34FGPBUoIX6jK8go",
      "TURNSTILE_SECRET ||",
      'ADMIN_PASSWORD || "',
    ];
    const files = walkTsFiles(path.join(ROOT, "src"));
    const hits: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const needle of forbidden) {
        if (text.includes(needle)) hits.push(`${path.relative(ROOT, file)}: ${needle}`);
      }
    }
    assert.deepEqual(hits, []);
  });

  it("admin-auth requires ADMIN_SESSION_SECRET (no password fallback)", () => {
    const auth = readFileSync(path.join(ROOT, "src/lib/admin-auth.ts"), "utf8");
    assert.match(auth, /Missing ADMIN_SESSION_SECRET/);
    assert.doesNotMatch(auth, /ADMIN_SESSION_SECRET \|\| process\.env\.ADMIN_PASSWORD/);
    assert.doesNotMatch(auth, /changeme-in-production/);
  });

  it("fs-json store can create + list applications", async () => {
    const prevCwd = process.cwd();
    const dir = mkdtempSync(path.join(tmpdir(), "cham-smoke-"));
    try {
      process.chdir(dir);
      mkdirSync(path.join(dir, "src", "data"), { recursive: true });
      const store = createFsJsonStore();
      assert.equal(store.backend, "fs-json");
      await store.createApplication({
        applicationId: "CHAM-SMOKE-1",
        full_name: "Smoke",
        email: "smoke@example.com",
        createdAt: "2026-11-30T00:00:00.000Z",
      });
      await store.appendAuditEvent({ event: "application.created", applicationId: "CHAM-SMOKE-1" });
      const list = await store.listApplications();
      assert.equal(list.length, 1);
      assert.equal(list[0].applicationId, "CHAM-SMOKE-1");
    } finally {
      process.chdir(prevCwd);
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("d1 store stub fails closed without DB binding", async () => {
    const store = createD1Store(null);
    assert.equal(store.backend, "d1");
    await assert.rejects(() => store.listApplications(), /D1 store not configured/);
    await assert.rejects(
      () =>
        store.createApplication({
          applicationId: "x",
          createdAt: new Date().toISOString(),
        }),
      /D1 store not configured/
    );
  });

  it("wrangler D1 stub still pending Founder database_id", () => {
    const wrangler = readFileSync(path.join(ROOT, "wrangler.jsonc"), "utf8");
    assert.match(wrangler, /PENDING_FOUNDER_D1_ID/);
    assert.match(wrangler, /"binding": "DB"/);
    const migration = readFileSync(path.join(ROOT, "migrations/0001_init.sql"), "utf8");
    assert.match(migration, /CREATE TABLE IF NOT EXISTS applications/);
    assert.match(migration, /CREATE TABLE IF NOT EXISTS audit_events/);
  });

  it("health route still reports ok payload shape", () => {
    const health = readFileSync(path.join(ROOT, "src/app/api/v1/health/route.ts"), "utf8");
    assert.match(health, /status:\s*"ok"/);
    assert.match(health, /version:\s*"1\.0\.0"/);
  });

  it("applications API requires TURNSTILE_SECRET (no hardcoded fallback)", () => {
    const route = readFileSync(path.join(ROOT, "src/app/api/v1/applications/route.ts"), "utf8");
    assert.match(route, /TURNSTILE_SECRET is required/);
    assert.doesNotMatch(route, /0x4AAAAAAA/);
    assert.doesNotMatch(route, /TURNSTILE_SECRET \|\|/);
  });
});
