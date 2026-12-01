import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { type NextRequest, NextResponse } from "next/server";

import { API_ERROR, jsonError } from "@/lib/api-error";
import { authorizeFeedRequest } from "@/lib/feed/auth";
import { parseAssetRequest } from "@/lib/feed/publish";
import { r2Config, signR2Upload, videoContentType } from "@/lib/integrations/r2";
import { mapiConfig, signAssetUpload, StoryblokMapiError } from "@/lib/integrations/storyblok-mapi";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimit(request);
  if (limited) {
    return limited;
  }
  const denied = authorizeFeedRequest(request);
  if (denied) {
    return denied;
  }
  const config = mapiConfig();
  if (!config) {
    return jsonError(API_ERROR.notConfigured, 503, {
      message: "Storyblok management access is not configured on this deployment",
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(API_ERROR.invalidJson, 400);
  }
  const parsed = parseAssetRequest(body);
  if (!parsed.ok) {
    return jsonError(API_ERROR.invalidBody, 400, { message: parsed.message });
  }

  // Videos go to the site's own bucket when it is set up: Storyblok refuses
  // them without a credit card on the space.
  const r2 = r2Config();
  if (r2 && videoContentType(parsed.value.filename)) {
    return NextResponse.json(signR2Upload(r2, parsed.value.filename), {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  }

  try {
    const upload = await signAssetUpload(config, parsed.value);
    return NextResponse.json(upload, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    // Storyblok answers this one with a 429, but it is a plan limit, not a rate
    // limit: no retry helps until the space has a card on file.
    if (error instanceof StoryblokMapiError && error.code === "credit_card_required") {
      console.warn("Feed asset refused: Storyblok wants a credit card for this file type");
      return jsonError(API_ERROR.uploadNotAllowed, 422, {
        message: "Storyblok only stores this file type once the space has a credit card on file.",
      });
    }
    console.error("Feed asset signing failed:", error);
    captureServerException(error, { tags: { route: "feed-assets" } });
    return jsonError(API_ERROR.upstream, 502, { message: "Storyblok did not sign the upload" });
  }
}
