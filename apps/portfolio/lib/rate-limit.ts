import arcjet, { cloudflare, fixedWindow, shield } from "@arcjet/next";
import { env } from "@httpjpg/env";
import type { NextRequest, NextResponse } from "next/server";

import { API_ERROR, type ApiErrorBody, jsonError } from "./api-error";

// Without ARCJET_KEY (dev, tests, previews) limiting is a no-op rather than an error.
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
        // Shared per-IP budget: one page load (favicons, widget polls, search) already passes 60.
        fixedWindow({ mode: "LIVE", window: "60s", max: 200 }),
      ],
    });
  }
  return client;
}

/** Fails open: a limiter error lets the request through. */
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
      // The clients turn it into "try again in n s" instead of a bare failure.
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
