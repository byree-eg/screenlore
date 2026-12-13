import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));

import { GET as cronGet } from "@/app/api/cron/sync/route";
import { GET as statsGet } from "@/app/api/admin/stats/route";
import { GET as healthGet } from "@/app/api/health/route";

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.CRON_SECRET;
  delete process.env.ADMIN_PASSWORD;
});

describe("/api/cron/sync", () => {
  it("rejects a request with no secret", async () => {
    process.env.CRON_SECRET = "correct-horse-battery";
    const response = await cronGet(new Request("https://example.com/api/cron/sync"));
    expect(response.status).toBe(401);
  });

  it("rejects a wrong secret", async () => {
    process.env.CRON_SECRET = "correct-horse-battery";
    const response = await cronGet(new Request("https://example.com/api/cron/sync?secret=nope"));
    expect(response.status).toBe(401);
  });

  it("runs the sync with the right secret and reports what came back", async () => {
    process.env.CRON_SECRET = "correct-horse-battery";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => [],
      }),
    );
    const response = await cronGet(new Request("https://example.com/api/cron/sync?secret=correct-horse-battery"));
    expect(response.status).toBe(200);
    const body = (await response.json()) as { run: { provider: string; ok: boolean }; recorded: boolean };
    expect(body.run.provider).toBe("tmdb");
    expect(body.recorded).toBe(false);
  });
});

describe("/api/admin/stats", () => {
  it("rejects a caller without the admin cookie", async () => {
    process.env.ADMIN_PASSWORD = "a-long-enough-password";
    const response = await statsGet(new Request("https://example.com/api/admin/stats"));
    expect(response.status).toBe(401);
  });
});

describe("/api/health", () => {
  it("answers with a status object", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({}) }),
    );
    const response = await healthGet();
    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean };
    expect(typeof body.ok).toBe("boolean");
  });
});
