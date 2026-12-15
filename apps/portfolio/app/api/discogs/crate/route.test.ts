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
  env: { DISCOGS_TOKEN: "tok" } as Record<string, string | undefined>,
}));
vi.mock("@httpjpg/env", () => ({ env }));

const { getConfig, enforceRateLimit, readDiscogsCrate, isDiscogsUsername } = vi.hoisted(() => ({
  getConfig: vi.fn(),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readDiscogsCrate: vi.fn(),
  isDiscogsUsername: vi.fn(() => true),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/integrations/discogs", () => ({ isDiscogsUsername }));
vi.mock("@/lib/queries/widget-status", () => ({
  readDiscogsCrate,
  WIDGET_MAX_AGE: { discogs: 900 },
}));

import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ recordCrateEnabled: true });
  enforceRateLimit.mockResolvedValue(null);
  isDiscogsUsername.mockReturnValue(true);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/discogs/crate", () => {
  it("answers 501 without asking upstream while it is switched off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ recordCrateEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readDiscogsCrate).not.toHaveBeenCalled();
  });

  it("returns the newest additions with their covers", async () => {
    getConfig.mockResolvedValueOnce({ discogs_username: "user" });
    readDiscogsCrate.mockResolvedValueOnce({
      ok: true,
      releases: [{ title: "Endtroducing.....", thumb: "data:image/webp;base64,AA" }],
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      releases: [{ title: "Endtroducing.....", thumb: "data:image/webp;base64,AA" }],
    });
    expect(readDiscogsCrate).toHaveBeenCalledWith("user", "tok");
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=900");
  });

  it("returns 501 when no username is configured", async () => {
    getConfig.mockResolvedValueOnce({});

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(readDiscogsCrate).not.toHaveBeenCalled();
  });

  it("returns 503 when the config story cannot be read", async () => {
    getConfig.mockResolvedValueOnce(null);

    expect((await GET(request)).status).toBe(503);
  });

  it("propagates the upstream status", async () => {
    getConfig.mockResolvedValueOnce({ discogs_username: "user" });
    readDiscogsCrate.mockResolvedValueOnce({ ok: false, status: 401, message: "token" });

    const response = await GET(request);

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({ message: "token" });
  });
});
