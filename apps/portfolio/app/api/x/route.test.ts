// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
const { env } = vi.hoisted(() => ({
  env: {
    XFLUX_API_KEY: "xflux_secret",
    XFLUX_API_URL: "https://www.xfluxapi.com/api/v1",
  } as Record<string, string | undefined>,
}));

vi.mock("@httpjpg/env", () => ({ env }));

vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { getConfig, readX, isXUsername, enforceRateLimit } = vi.hoisted(() => ({
  getConfig: vi.fn(),
  readX: vi.fn(),
  isXUsername: vi.fn(() => true),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/integrations/x-posts", () => ({ isXUsername }));
vi.mock("@/lib/queries/widget-status", () => ({ WIDGET_MAX_AGE: { x: 3600 }, readX }));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ xEnabled: true, xClientEnabled: false });
  env.XFLUX_API_KEY = "xflux_secret";
  isXUsername.mockReturnValue(true);
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/x", () => {
  it("answers 501 without asking upstream while it is switched off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ xEnabled: false, xClientEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readX).not.toHaveBeenCalled();
  });

  it("returns the timeline when configured", async () => {
    getConfig.mockResolvedValueOnce({ x_username: "dmnktoe" });
    readX.mockResolvedValueOnce({ profile: { username: "dmnktoe" }, posts: [{ text: "Hello" }] });

    const response = await GET(request);

    expect(readX).toHaveBeenCalledWith(
      "dmnktoe",
      "https://www.xfluxapi.com/api/v1",
      "xflux_secret",
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      profile: { username: "dmnktoe" },
      posts: [{ text: "Hello" }],
    });
  });

  it("caches the response for an hour", async () => {
    getConfig.mockResolvedValueOnce({ x_username: "dmnktoe" });
    readX.mockResolvedValueOnce({ profile: {}, posts: [] });

    const response = await GET(request);

    expect(response.headers.get("Cache-Control")).toContain("s-maxage=3600");
  });

  it("passes the rate limiter's response straight through", async () => {
    const limited = new Response(null, { status: 429 });
    enforceRateLimit.mockResolvedValueOnce(limited as never);

    const response = await GET(request);

    expect(response.status).toBe(429);
    expect(getConfig).not.toHaveBeenCalled();
  });

  it("returns 501 without an api key, before touching Storyblok", async () => {
    env.XFLUX_API_KEY = undefined;

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(getConfig).not.toHaveBeenCalled();
  });

  it("returns 501 when no username is configured", async () => {
    getConfig.mockResolvedValueOnce({});

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({
      error: "not_configured",
    });
  });

  it("ignores a malformed username from config", async () => {
    getConfig.mockResolvedValueOnce({ x_username: "../admin" });
    isXUsername.mockReturnValue(false);

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(readX).not.toHaveBeenCalled();
  });

  it("returns 503 when the config story cannot be read", async () => {
    getConfig.mockResolvedValueOnce(null);

    const response = await GET(request);

    expect(response.status).toBe(503);
  });

  it("answers 502 when XFlux had no posts", async () => {
    getConfig.mockResolvedValueOnce({ x_username: "dmnktoe" });
    readX.mockResolvedValueOnce(null);

    const response = await GET(request);

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.stringContaining("XFLUX_API_KEY"),
    });
  });

  it("reports unexpected errors and returns a 500", async () => {
    getConfig.mockResolvedValueOnce({ x_username: "dmnktoe" });
    readX.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
    expect(captureServerException).toHaveBeenCalledOnce();
  });

  it("keeps draft responses out of shared caches", async () => {
    const { draftMode } = await import("next/headers");
    vi.mocked(draftMode).mockResolvedValueOnce({ isEnabled: true } as never);
    getConfig.mockResolvedValueOnce({ x_username: "dmnktoe" });
    readX.mockResolvedValueOnce({ profile: {}, posts: [] });

    const response = await GET(request);

    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });
});
