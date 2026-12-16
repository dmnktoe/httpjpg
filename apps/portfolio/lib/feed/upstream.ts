import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextResponse } from "next/server";

import { API_ERROR, type ApiErrorBody, jsonError } from "../api-error";
import { UPLOAD_UNFINISHED_REASON } from "../api-error-code";
import { StoryblokMapiError, UnfinishedUploadError } from "../integrations/storyblok-mapi";

export interface FeedUpstreamFailureOptions {
  route: string;
  message: string;
}

export function feedUpstreamFailure(
  error: unknown,
  { route, message }: FeedUpstreamFailureOptions,
): NextResponse<ApiErrorBody> {
  const status = error instanceof StoryblokMapiError ? error.status : null;

  // Storyblok's 429 here is a plan limit, not a rate limit, so no retry helps.
  if (error instanceof StoryblokMapiError && error.code === "credit_card_required") {
    console.warn("Feed upload refused: Storyblok wants a credit card for this file type");
    return jsonError(API_ERROR.uploadNotAllowed, 422, {
      message: "Storyblok only stores this file type once the space has a credit card on file.",
    });
  }

  console.error(`Feed request failed (${route}):`, error);
  const tags: Record<string, string> =
    status === null ? { route } : { route, upstream_status: String(status) };

  if (status === 401 || status === 403) {
    captureServerException(error, { tags, fingerprint: ["storyblok-mapi", "unauthorized"] });
    return jsonError(API_ERROR.upstreamUnauthorized, 502, {
      message:
        "Storyblok refused the site's management token: replace STORYBLOK_MANAGEMENT_TOKEN on the deployment.",
    });
  }
  if (status === 429) {
    captureServerException(error, { tags, fingerprint: ["storyblok-mapi", "rate-limited"] });
    return jsonError(API_ERROR.upstreamRateLimited, 502, {
      message: "Storyblok is turning the site away for a moment: try again in a minute.",
    });
  }
  captureServerException(error, { tags });
  return jsonError(API_ERROR.upstream, 502, {
    message,
    ...(error instanceof UnfinishedUploadError ? { reason: UPLOAD_UNFINISHED_REASON } : {}),
  });
}
