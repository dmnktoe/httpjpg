// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));
// `"use cache"` is inert under Vitest, so the read runs directly.
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));
vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { env, getFeatureFlags, enforceRateLimit, fetchVisitorCount } = vi.hoisted(() => ({
  env: {} as Record<string, string | undefined>,
  getFeatureFlags: vi.fn(),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  fetchVisitorCount: vi.fn(),
}));

vi.mock("@httpjpg/env", () => ({ env }));
vi.mock("@/lib/queries/widgets", () => ({ getFeatureFlags }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
vi.mock("@/lib/integrations/umami", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/integrations/umami")>()),
  fetchVisitorCount,
}));

import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;
const WEBSITE_ID = "5f1c2b9a-1d2e-4f3a-9b8c-7d6e5f4a3b2c";

beforeEach(() => {
  vi.clearAllMocks();
  enforceRateLimit.mockResolvedValue(null);
  getFeatureFlags.mockResolvedValue({ visitorsCounterEnabled: true });
  Object.assign(env, {
    NEXT_PUBLIC_UMAMI_ID: WEBSITE_ID,
    NEXT_PUBLIC_UMAMI_SRC: "https://analytics.test/script.js",
    UMAMI_API_URL: undefined,
    UMAMI_API_USERNAME: "counter",
    UMAMI_API_PASSWORD: "secret",
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/visitors", () => {
  it("answers the count, cached at the edge", async () => {
    fetchVisitorCount.mockResolvedValueOnce({
      ok: true,
      visitors: 13370,
      pageviews: 42000,
      online: 3,
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      visitors: 13370,
      pageviews: 42000,
      online: 3,
    });
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=300");
    expect(fetchVisitorCount).toHaveBeenCalledWith({
      apiUrl: "https://analytics.test/api",
      websiteId: WEBSITE_ID,
      username: "counter",
      password: "secret",
    });
    expect(cacheLife).toHaveBeenCalledWith({ revalidate: 300 });
  });

  it("stays off until the config story switches it on", async () => {
    getFeatureFlags.mockResolvedValueOnce({ visitorsCounterEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(fetchVisitorCount).not.toHaveBeenCalled();
  });

  it("asks for the Umami user it is missing", async () => {
    env.UMAMI_API_PASSWORD = undefined;

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.stringContaining("UMAMI_API_PASSWORD"),
    });
  });

  it("passes a refused login on and holds it only briefly", async () => {
    fetchVisitorCount.mockResolvedValueOnce({ ok: false, status: 401, message: "Status 401." });

    const response = await GET(request);

    expect(response.status).toBe(401);
    expect(cacheLife).toHaveBeenCalledWith({ revalidate: 60 });
  });
});
