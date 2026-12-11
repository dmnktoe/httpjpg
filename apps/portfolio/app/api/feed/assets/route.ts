import { type NextRequest, NextResponse } from "next/server";

import { API_ERROR, jsonError } from "@/lib/api-error";
import { authorizeFeedRequest } from "@/lib/feed/auth";
import { parseAssetRequest } from "@/lib/feed/publish";
import { feedUpstreamFailure } from "@/lib/feed/upstream";
import { r2Config, signR2Upload, videoContentType } from "@/lib/integrations/r2";
import { mapiConfig, signAssetUpload } from "@/lib/integrations/storyblok-mapi";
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

  // Storyblok stores videos only with a credit card on the space, so they go to R2.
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
    return feedUpstreamFailure(error, {
      route: "feed-assets",
      message: "Storyblok did not sign the upload",
    });
  }
}
