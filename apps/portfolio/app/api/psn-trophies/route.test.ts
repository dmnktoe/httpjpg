// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
const mockEnv = vi.hoisted(() => ({ PSN_NPSSO: "npsso-token" as string | undefined }));

vi.mock("@httpjpg/env", () => ({ env: mockEnv }));

vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { getConfig, enforceRateLimit, fetchRecentTrophies, isPsnUsername } = vi.hoisted(() => ({
  getConfig: vi.fn(),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  fetchRecentTrophies: vi.fn(),
  isPsnUsername: vi.fn(() => true),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/integrations/psn-trophies", () => ({ fetchRecentTrophies, isPsnUsername }));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  getWidgetConfig.mockResolvedValue({ psnEnabled: true });
  vi.clearAllMocks();
  enforceRateLimit.mockResolvedValue(null);
  mockEnv.PSN_NPSSO = "npsso-token";
  isPsnUsername.mockReturnValue(true);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/psn-trophies", () => {
  it("serves the footer's trophy line while the PSN card is off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ psnEnabled: false, psnTrophyEnabled: true });
    getConfig.mockResolvedValueOnce({});
    fetchRecentTrophies.mockResolvedValueOnce({ ok: true, trophies: [], avatar: null });

    const response = await GET(request);

    expect(response.status).toBe(200);
  });

  it("answers 501 without asking upstream while the widget is off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ psnEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(fetchRecentTrophies).not.toHaveBeenCalled();
  });

  it("returns 501 when PSN_NPSSO is not configured", async () => {
    mockEnv.PSN_NPSSO = undefined;

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(fetchRecentTrophies).not.toHaveBeenCalled();
  });

  it("returns trophies with a cache header", async () => {
    getConfig.mockResolvedValueOnce({ psn_username: "player" });
    fetchRecentTrophies.mockResolvedValueOnce({
      ok: true,
      trophies: [{ name: "Platinum" }],
      avatar: "https://example.com/a.png",
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe(
      "public, s-maxage=300, stale-while-revalidate=600",
    );
    await expect(response.json()).resolves.toEqual({
      trophies: [{ name: "Platinum" }],
      avatar: "https://example.com/a.png",
    });
    expect(fetchRecentTrophies).toHaveBeenCalledWith("npsso-token", "player");
  });

  it("ignores a malformed username from the Storyblok config", async () => {
    getConfig.mockResolvedValueOnce({ psn_username: "bad name" });
    isPsnUsername.mockReturnValue(false);
    fetchRecentTrophies.mockResolvedValueOnce({ ok: true, trophies: [] });

    await GET(request);

    expect(fetchRecentTrophies).toHaveBeenCalledWith("npsso-token", undefined);
  });

  it("falls back to no username when the config story cannot be read", async () => {
    getConfig.mockResolvedValueOnce(null);
    fetchRecentTrophies.mockResolvedValueOnce({ ok: true, trophies: [] });

    await GET(request);

    expect(fetchRecentTrophies).toHaveBeenCalledWith("npsso-token", undefined);
  });

  it("falls back to no username when the config story is empty", async () => {
    getConfig.mockResolvedValueOnce({});
    fetchRecentTrophies.mockResolvedValueOnce({ ok: true, trophies: [] });

    await GET(request);

    expect(fetchRecentTrophies).toHaveBeenCalledWith("npsso-token", undefined);
  });

  it("propagates the upstream status and reason when the trophy fetch fails", async () => {
    getConfig.mockResolvedValueOnce({});
    fetchRecentTrophies.mockResolvedValueOnce({
      ok: false,
      status: 429,
      reason: "upstream",
      message: "rate limited",
      reportable: false,
    });

    const response = await GET(request);

    expect(response.status).toBe(429);
    await expect(response.json()).resolves.toEqual({
      error: "upstream_unavailable",
      message: "Failed to fetch PSN trophies",
      reason: "upstream",
    });
    expect(captureServerException).not.toHaveBeenCalled();
  });

  it("reports a reportable failure to Sentry tagged with its reason", async () => {
    const error = new Error("NPSSO rejected");
    getConfig.mockResolvedValueOnce({});
    fetchRecentTrophies.mockResolvedValueOnce({
      ok: false,
      status: 503,
      reason: "auth",
      message: "NPSSO rejected",
      error,
      reportable: true,
    });

    const response = await GET(request);

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error: "upstream_unavailable",
      message: "Failed to fetch PSN trophies",
      reason: "auth",
    });
    expect(captureServerException).toHaveBeenCalledWith(error, {
      tags: { route: "psn-trophies", reason: "auth" },
    });
  });

  it("reports unexpected errors and returns a 500", async () => {
    getConfig.mockResolvedValueOnce({});
    fetchRecentTrophies.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "internal_error",
      message: "Failed to fetch PSN trophies",
    });
    expect(captureServerException).toHaveBeenCalledOnce();
  });

  it("keeps draft responses out of shared caches", async () => {
    const { draftMode } = await import("next/headers");
    vi.mocked(draftMode).mockResolvedValueOnce({ isEnabled: true } as never);
    getConfig.mockResolvedValueOnce({ psn_username: "dmnktoe" });
    fetchRecentTrophies.mockResolvedValueOnce({ ok: true, trophies: [], avatar: null });

    const response = await GET(request);

    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("short-circuits when rate limited", async () => {
    enforceRateLimit.mockResolvedValueOnce(new Response(null, { status: 429 }) as never);

    const response = await GET(request);

    expect(response.status).toBe(429);
    expect(fetchRecentTrophies).not.toHaveBeenCalled();
  });
});
