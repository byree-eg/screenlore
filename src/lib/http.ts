import { recordLog } from "@/lib/log";

export class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

interface FetchOptions {
  revalidate?: number;
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
}

/**
 * Fetch JSON with a timeout, one retry on network/5xx failures and a
 * Next.js data-cache revalidation window. Never throws for 4xx: callers get a
 * typed HttpError so a missing provider key cannot crash a page.
 */
export async function fetchJson<T>(url: string, options: FetchOptions = {}): Promise<T> {
  const { revalidate = 3600, timeoutMs = 8000, retries = 1, headers = {} } = options;
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        headers: { accept: "application/json", ...headers },
        signal: controller.signal,
        next: { revalidate },
      });
      if (response.status === 404) throw new HttpError("Not found", 404);
      if (!response.ok) {
        throw new HttpError(`Upstream responded ${response.status}`, response.status);
      }
      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
      const status = error instanceof HttpError ? error.status : 0;
      const retryable = status === 0 || status >= 500;
      if (!retryable || attempt === retries) break;
      await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
    } finally {
      clearTimeout(timer);
    }
  }

  const message = lastError instanceof Error ? lastError.message : "Unknown network error";
  recordLog("warn", "http", `${message} :: ${url.replace(/(api_key=)[^&]+/, "$1***")}`);
  throw lastError instanceof HttpError ? lastError : new HttpError(message, 0);
}
