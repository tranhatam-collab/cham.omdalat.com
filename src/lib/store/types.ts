export type ApplicationRecord = Record<string, unknown> & {
  applicationId: string;
  createdAt: string;
};

export type AuditEvent = Record<string, unknown> & {
  timestamp: string;
};

export interface ApplicationStore {
  readonly backend: "fs-json" | "d1";
  listApplications(): Promise<ApplicationRecord[]>;
  createApplication(application: ApplicationRecord): Promise<void>;
  appendAuditEvent(event: Omit<AuditEvent, "timestamp"> & { timestamp?: string }): Promise<void>;
}
