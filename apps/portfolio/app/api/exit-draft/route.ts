import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import { draftMode } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const draft = await draftMode();
    draft.disable();

    const url = exitTarget(request);
    url.searchParams.delete("_draft");
    url.searchParams.delete("_storyblok");
    url.searchParams.delete("_storyblok_tk[space_id]");
    url.searchParams.delete("_storyblok_tk[timestamp]");
    url.searchParams.delete("_storyblok_tk[token]");

    const response = NextResponse.redirect(url);
    response.headers.set("Cache-Control", "no-store, must-revalidate");

    return response;
  } catch (error) {
    captureServerException(error);
    return NextResponse.redirect(new URL("/", request.url));
  }
}

/** `?redirect=` and `Referer` are anyone's to set: only a page of this site is a destination. */
function exitTarget(request: NextRequest): URL {
  const home = new URL("/", request.url);
  const candidate = request.nextUrl.searchParams.get("redirect") || request.headers.get("referer");
  if (!candidate) {
    return home;
  }
  try {
    const url = new URL(candidate, request.url);
    return url.origin === home.origin ? url : home;
  } catch {
    return home;
  }
}
