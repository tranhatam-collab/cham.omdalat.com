import * as fs from "fs";
import * as path from "path";
import type { ApplicationRecord, ApplicationStore, AuditEvent } from "./types";

function dataDir(): string {
  return path.join(process.cwd(), "src", "data");
}

function applicationsFile(): string {
  return path.join(dataDir(), "applications.json");
}

function auditFile(): string {
  return path.join(dataDir(), "audit.json");
}

function readJson(filePath: string): Record<string, unknown>[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeJson(filePath: string, data: Record<string, unknown>[]): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export function createFsJsonStore(): ApplicationStore {
  return {
    backend: "fs-json",

    async listApplications() {
      return readJson(applicationsFile()) as ApplicationRecord[];
    },

    async createApplication(application) {
      const applications = readJson(applicationsFile());
      applications.push(application);
      writeJson(applicationsFile(), applications);
    },

    async appendAuditEvent(event) {
      const events = readJson(auditFile());
      const row: AuditEvent = {
        ...event,
        timestamp: event.timestamp ?? new Date().toISOString(),
      };
      events.push(row);
      writeJson(auditFile(), events);
    },
  };
}
