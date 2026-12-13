/**
 * Small in-memory ring buffer for provider errors and sync runs.
 * Per server instance only: it is a diagnostic aid, not durable storage.
 */
export interface LogEntry {
  at: string;
  level: "info" | "warn" | "error";
  scope: string;
  message: string;
}

const MAX = 200;
const buffer: LogEntry[] = [];

export function recordLog(level: LogEntry["level"], scope: string, message: string): void {
  buffer.push({ at: new Date().toISOString(), level, scope, message: message.slice(0, 500) });
  if (buffer.length > MAX) buffer.splice(0, buffer.length - MAX);
  if (level === "error") console.error(`[${scope}] ${message}`);
}

export function recentLogs(limit = 50): LogEntry[] {
  return buffer.slice(-limit).reverse();
}
