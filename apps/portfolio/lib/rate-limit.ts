import arcjet, { cloudflare, fixedWindow, shield } from "@arcjet/next";
import { env } from "@httpjpg/env";
import type { NextRequest, NextResponse } from "next/server";

import { API_ERROR, type ApiErrorBody, jsonError } from "./api-error";

let client: ReturnType<typeof arcjet> | null = null;

function getClient() {
  if (!env.ARCJET_KEY) {
    return null;
  }
  if (!client) {
    client = arcjet({
      key: env.ARCJET_KEY,
      proxies: [cloudflare()],
      rules: [
        shield({ mode: "LIVE" }),
        // One page load (favicons, widget polls, search) already passes 60 requests from one IP.
        fixedWindow({ mode: "LIVE", window: "60s", max: 200 }),
      ],
    });
  }
  return client;
}

export async function enforceRateLimit(
  request: NextRequest,
): Promise<NextResponse<ApiErrorBody> | null> {
  const aj = getClient();
  if (!aj) {
    return null;
  }

  try {
    const decision = await aj.protect(request);
    if (decision.isDenied()) {
      const { reason } = decision;
      if (!reason.isRateLimit()) {
        return jsonError(API_ERROR.forbidden, 403);
      }
      const retryAfter = Number.isFinite(reason.reset)
        ? Math.max(1, Math.ceil(reason.reset))
        : null;
      return jsonError(API_ERROR.rateLimited, 429, {
        headers: retryAfter === null ? undefined : { "Retry-After": String(retryAfter) },
      });
    }
  } catch (error) {
    console.error("Arcjet rate-limit check failed; allowing request:", error);
  }

  return null;
}
