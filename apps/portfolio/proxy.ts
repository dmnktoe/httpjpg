import { env } from "@httpjpg/env";
import { validateStoryblokPreviewToken } from "@httpjpg/storyblok-utils";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { isPublishedStory } from "@/lib/story-index";
import { lowerCasePath, storySlugForPath } from "@/lib/story-route";
import { isStoryblokEditorRequest } from "@/lib/storyblok-editor";
import { STORYBLOK_SLUGS } from "@/lib/storyblok-slugs";

const NOT_FOUND_ROUTE = "/_not-found";
const HOME_STORY_PATH = `/${STORYBLOK_SLUGS.HOME}`;
const DRAFT_MODE_COOKIE = "__prerender_bypass";

const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), browsing-topics=()",
};

export async function proxy(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const hasStoryblokToken = searchParams.has("_storyblok_tk[space_id]");
  const inEditor = isStoryblokEditorRequest(request);

  if (
    hasStoryblokToken &&
    !(await validateStoryblokPreviewToken(searchParams, env.STORYBLOK_PREVIEW_TOKEN))
  ) {
    return NextResponse.json({ error: "Invalid Storyblok token" }, { status: 401 });
  }

  if (!inEditor && request.nextUrl.pathname === HOME_STORY_PATH) {
    return permanentRedirect(request, "/");
  }

  const slug = indexedSlug(request, inEditor);
  const isPublished = slug ? await isPublishedStory(slug) : null;
  const lowerCased = isPublished ? lowerCasePath(request.nextUrl.pathname) : null;
  if (lowerCased) {
    return permanentRedirect(request, lowerCased);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  if (inEditor) {
    requestHeaders.set("x-storyblok-editor", "1");
  }

  // Only a definite miss is a 404; `null` means the index could not be read, and the page is served.
  const response =
    isPublished === false
      ? NextResponse.rewrite(new URL(NOT_FOUND_ROUTE, request.url), {
          request: { headers: requestHeaders },
        })
      : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set(
    "Content-Security-Policy",
    "frame-ancestors 'self' https://app.storyblok.com",
  );
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }

  if (inEditor) {
    response.headers.set("Cache-Control", "no-store, must-revalidate");
    response.headers.set("Pragma", "no-cache");
  }

  return response;
}

function permanentRedirect(request: NextRequest, pathname: string): NextResponse {
  const target = request.nextUrl.clone();
  target.pathname = pathname;
  const redirect = NextResponse.redirect(target, 308);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    redirect.headers.set(name, value);
  }
  return redirect;
}

function indexedSlug(request: NextRequest, inEditor: boolean): string | null {
  // The index holds published stories only, so drafts and the editor must never be checked against it.
  if (process.env.NODE_ENV === "development" || inEditor) {
    return null;
  }
  if (env.NEXT_PUBLIC_STORYBLOK_VERSION === "draft") {
    return null;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return null;
  }
  if (request.cookies.has(DRAFT_MODE_COOKIE)) {
    return null;
  }
  return storySlugForPath(request.nextUrl.pathname);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)"],
};
