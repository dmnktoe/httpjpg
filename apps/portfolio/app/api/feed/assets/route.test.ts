// @vitest-environment node
import { beforeEach, vi } from "vitest";

vi.mock("@/lib/rate-limit", () => ({
  enforceRateLimit: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/lib/feed/auth", () => ({
  authorizeFeedRequest: vi.fn().mockReturnValue(null),
}));

vi.mock("@/lib/integrations/storyblok-mapi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/integrations/storyblok-mapi")>()),
  mapiConfig: vi.fn(),
  signAssetUpload: vi.fn(),
}));

vi.mock("@/lib/integrations/r2", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/integrations/r2")>()),
  r2Config: vi.fn().mockReturnValue(null),
}));

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { NextRequest, NextResponse } from "next/server";

import { authorizeFeedRequest } from "@/lib/feed/auth";
import { r2Config } from "@/lib/integrations/r2";
import { mapiConfig, signAssetUpload, StoryblokMapiError } from "@/lib/integrations/storyblok-mapi";
import { enforceRateLimit } from "@/lib/rate-limit";

import { POST } from "./route";

const CONFIG = { token: "pat", spaceId: "42" };
const SIGNED = { id: 7, uploadUrl: "https://s3.test/bucket", fields: { key: "f/42/a.jpg" } };

function post(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/feed/assets", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.mocked(r2Config).mockReturnValue(null);
  vi.clearAllMocks();
  vi.mocked(enforceRateLimit).mockResolvedValue(null);
  vi.mocked(authorizeFeedRequest).mockReturnValue(null);
  vi.mocked(mapiConfig).mockReturnValue(CONFIG);
  vi.mocked(signAssetUpload).mockResolvedValue(SIGNED);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/feed/assets", () => {
  it("signs an upload for the composer", async () => {
    const response = await POST(post({ filename: "dsc0001.jpg", width: 2592, height: 1944 }));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(SIGNED);
    expect(signAssetUpload).toHaveBeenCalledWith(CONFIG, {
      filename: "dsc0001.jpg",
      size: "2592x1944",
    });
  });

  it("returns the rate-limit refusal", async () => {
    vi.mocked(enforceRateLimit).mockResolvedValue(
      NextResponse.json({ error: "rate_limited" }, { status: 429 }) as never,
    );

    expect((await POST(post({ filename: "a.jpg" }))).status).toBe(429);
    expect(signAssetUpload).not.toHaveBeenCalled();
  });

  it("returns the auth refusal", async () => {
    vi.mocked(authorizeFeedRequest).mockReturnValue(
      NextResponse.json({ error: "unauthorized" }, { status: 401 }) as never,
    );

    expect((await POST(post({ filename: "a.jpg" }))).status).toBe(401);
    expect(signAssetUpload).not.toHaveBeenCalled();
  });

  it("answers 503 without management access", async () => {
    vi.mocked(mapiConfig).mockReturnValue(null);

    const response = await POST(post({ filename: "a.jpg" }));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: "not_configured" });
  });

  it("rejects a body that is not JSON", async () => {
    const response = await POST(post("{nope"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_json" });
  });

  it("rejects an unsupported file", async () => {
    const response = await POST(post({ filename: "notes.pdf" }));

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: "invalid_body" });
  });

  it("reports an upstream failure", async () => {
    const failure = new Error("Storyblok is down");
    vi.mocked(signAssetUpload).mockRejectedValue(failure);

    const response = await POST(post({ filename: "a.jpg" }));

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ error: "upstream_unavailable" });
    expect(captureServerException).toHaveBeenCalledWith(failure, {
      tags: { route: "feed-assets" },
    });
  });

  it("explains a file type the Storyblok plan refuses instead of reporting an outage", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.mocked(signAssetUpload).mockRejectedValue(
      new StoryblokMapiError(429, "POST /assets/ failed (429)", "credit_card_required"),
    );

    const response = await POST(post({ filename: "track.wav" }));

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      error: "upload_not_allowed",
      message: "Storyblok only stores this file type once the space has a credit card on file.",
    });
    expect(captureServerException).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("names the missing R2 settings when a video falls back to Storyblok", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.mocked(signAssetUpload).mockRejectedValue(
      new StoryblokMapiError(429, "POST /assets/ failed (429)", "credit_card_required"),
    );

    const response = await POST(post({ filename: "clip.mp4" }));

    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.error).toBe("upload_not_allowed");
    expect(body.message).toContain("Cloudflare R2");
    expect(body.message).toContain("R2_PUBLIC_URL");
    warn.mockRestore();
  });

  it("signs a video for the bucket when it is set up, and nothing else", async () => {
    vi.mocked(r2Config).mockReturnValue({
      accountId: "acc",
      accessKeyId: "id",
      secretAccessKey: "secret",
      bucket: "media",
      publicUrl: "https://cdn.test",
    });

    const video = await POST(post({ filename: "post-1.mp4" }));
    expect(video.status).toBe(201);
    expect(await video.json()).toMatchObject({
      method: "PUT",
      headers: { "Content-Type": "video/mp4" },
      url: expect.stringMatching(/^https:\/\/cdn\.test\/feed\/.+-post-1\.mp4$/),
      uploadUrl: expect.stringMatching(/^https:\/\/acc\.r2\.cloudflarestorage\.com\/media\/feed\//),
    });
    expect(signAssetUpload).not.toHaveBeenCalled();

    const image = await POST(post({ filename: "post-1.jpg" }));
    expect(await image.json()).toEqual(SIGNED);
    expect(signAssetUpload).toHaveBeenCalledTimes(1);
  });
});
