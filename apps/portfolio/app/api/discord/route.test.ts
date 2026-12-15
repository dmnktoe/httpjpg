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

const { getConfig, enforceRateLimit, readDiscordPresence, isDiscordUserId } = vi.hoisted(() => ({
  getConfig: vi.fn(),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readDiscordPresence: vi.fn(),
  isDiscordUserId: vi.fn(() => true),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/integrations/discord", () => ({ isDiscordUserId }));
vi.mock("@/lib/queries/widget-status", () => ({
  WIDGET_MAX_AGE: { discord: 30 },
  readDiscordPresence,
}));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ discordEnabled: true, buddyListEnabled: false });
  enforceRateLimit.mockResolvedValue(null);
  isDiscordUserId.mockReturnValue(true);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/discord", () => {
  it("answers 501 without asking upstream while it is switched off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ discordEnabled: false, buddyListEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readDiscordPresence).not.toHaveBeenCalled();
  });

  it("returns the presence payload when configured", async () => {
    getConfig.mockResolvedValueOnce({ discord_user_id: "123" });
    readDiscordPresence.mockResolvedValueOnce({ ok: true, presence: { status: "online" } });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "online" });
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=30");
  });

  it("returns 501 when no user id is configured", async () => {
    getConfig.mockResolvedValueOnce({});

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({
      error: "not_configured",
    });
  });

  it("returns 503 when the config story cannot be read", async () => {
    getConfig.mockResolvedValueOnce(null);

    const response = await GET(request);

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ error: "config_unavailable" });
  });

  it("ignores a malformed user id from config", async () => {
    getConfig.mockResolvedValueOnce({ discord_user_id: "not-an-id" });
    isDiscordUserId.mockReturnValue(false);

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(readDiscordPresence).not.toHaveBeenCalled();
  });

  it("propagates the upstream status when Lanyard is unavailable", async () => {
    getConfig.mockResolvedValueOnce({ discord_user_id: "123" });
    readDiscordPresence.mockResolvedValueOnce({ ok: false, status: 404, message: "not found" });

    const response = await GET(request);

    expect(response.status).toBe(404);
  });

  it("short-circuits when rate limited", async () => {
    enforceRateLimit.mockResolvedValueOnce(new Response(null, { status: 429 }) as never);

    const response = await GET(request);

    expect(response.status).toBe(429);
    expect(getConfig).not.toHaveBeenCalled();
  });

  it("reports unexpected errors as a 500 without leaking the message", async () => {
    getConfig.mockResolvedValueOnce({ discord_user_id: "123" });
    readDiscordPresence.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "internal_error",
      message: "Failed to fetch Discord status",
    });
    expect(captureServerException).toHaveBeenCalledOnce();
  });
});
