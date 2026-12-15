// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));
vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { env } = vi.hoisted(() => ({
  env: { LISTENBRAINZ_TOKEN: "tok" } as Record<string, string | undefined>,
}));
vi.mock("@httpjpg/env", () => ({ env }));

const { getConfig, enforceRateLimit, readListenbrainzListens } = vi.hoisted(() => ({
  getConfig: vi.fn(),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readListenbrainzListens: vi.fn(),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/queries/widget-status", () => ({
  WIDGET_MAX_AGE: { listenbrainz: 60 },
  readListenbrainzListens,
}));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;
const LISTENS = { tracks: [{ title: "Teardrop" }], total: 48213, playCount: 12 };

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ listenbrainzEnabled: true });
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/listenbrainz", () => {
  it("answers 501 without asking upstream while it is switched off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ listenbrainzEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readListenbrainzListens).not.toHaveBeenCalled();
  });

  it("returns the listens, cached at the edge for a minute", async () => {
    getConfig.mockResolvedValue({ listenbrainz_username: "yl33ly" });
    readListenbrainzListens.mockResolvedValueOnce(LISTENS);

    const response = await GET(request);

    expect(readListenbrainzListens).toHaveBeenCalledWith("yl33ly", "tok");
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(LISTENS);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=60");
  });

  it("returns 501 when no username is configured", async () => {
    getConfig.mockResolvedValue({});

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
  });

  it("ignores a malformed username from config", async () => {
    getConfig.mockResolvedValue({ listenbrainz_username: "../stats" });

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(readListenbrainzListens).not.toHaveBeenCalled();
  });

  it("returns 503 when the config story cannot be read", async () => {
    getConfig.mockResolvedValue(null);

    expect((await GET(request)).status).toBe(503);
  });

  it("answers 502 when ListenBrainz has nothing for the user", async () => {
    getConfig.mockResolvedValue({ listenbrainz_username: "ghost" });
    readListenbrainzListens.mockResolvedValueOnce(null);

    const response = await GET(request);

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.stringContaining("listenbrainz_username"),
    });
  });

  it("reports unexpected errors and returns a 500", async () => {
    getConfig.mockResolvedValue({ listenbrainz_username: "yl33ly" });
    readListenbrainzListens.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
    expect(captureServerException).toHaveBeenCalledOnce();
  });
});
