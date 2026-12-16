// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";

import { StoryblokMapiError, UnfinishedUploadError } from "../integrations/storyblok-mapi";
import { feedUpstreamFailure } from "./upstream";

const OPTIONS = { route: "feed-post", message: "Storyblok did not delete the post" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("feedUpstreamFailure", () => {
  it.each([401, 403])(
    "names a token Storyblok refuses with %i and groups it in one issue",
    async (status) => {
      const error = new StoryblokMapiError(status, `GET /stories failed (${status})`);

      const response = feedUpstreamFailure(error, OPTIONS);

      expect(response.status).toBe(502);
      expect(await response.json()).toEqual({
        error: "upstream_unauthorized",
        message: expect.stringContaining("STORYBLOK_MANAGEMENT_TOKEN"),
      });
      expect(captureServerException).toHaveBeenCalledWith(error, {
        tags: { route: "feed-post", upstream_status: String(status) },
        fingerprint: ["storyblok-mapi", "unauthorized"],
      });
    },
  );

  it("tells Storyblok's rate limit apart from the site's own", async () => {
    const error = new StoryblokMapiError(429, "DELETE /stories/12 failed (429)");

    const response = feedUpstreamFailure(error, OPTIONS);

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ error: "upstream_rate_limited" });
    expect(captureServerException).toHaveBeenCalledWith(error, {
      tags: { route: "feed-post", upstream_status: "429" },
      fingerprint: ["storyblok-mapi", "rate-limited"],
    });
  });

  it("tells the client when an upload never reached Storyblok", async () => {
    const error = new UnfinishedUploadError(7, 404, "GET /assets/7/finish_upload failed (404)");

    const response = feedUpstreamFailure(error, OPTIONS);

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: "upstream_unavailable",
      message: OPTIONS.message,
      reason: "upload_unfinished",
    });
  });

  it("explains a file type the plan refuses without reporting it", async () => {
    const error = new StoryblokMapiError(429, "POST /assets/ failed (429)", "credit_card_required");

    const response = feedUpstreamFailure(error, OPTIONS);

    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ error: "upload_not_allowed" });
    expect(captureServerException).not.toHaveBeenCalled();
  });

  it("reports anything else as an outage with the caller's message", async () => {
    const error = new StoryblokMapiError(500, "DELETE /stories/12 failed (500)");

    const response = feedUpstreamFailure(error, OPTIONS);

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: "upstream_unavailable",
      message: "Storyblok did not delete the post",
    });
    expect(captureServerException).toHaveBeenCalledWith(error, {
      tags: { route: "feed-post", upstream_status: "500" },
    });
  });

  it("reports an error that never reached Storyblok without a status", () => {
    const error = new TypeError("fetch failed");

    feedUpstreamFailure(error, OPTIONS);

    expect(captureServerException).toHaveBeenCalledWith(error, { tags: { route: "feed-post" } });
  });
});
