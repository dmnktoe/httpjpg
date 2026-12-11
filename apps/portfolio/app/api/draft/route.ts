import { env } from "@httpjpg/env";
import { draftMode } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const secret = searchParams.get("secret");
  const slug = searchParams.get("slug");

  if (!secret) {
    return NextResponse.json({ message: "Missing secret parameter" }, { status: 400 });
  }
  if (secret !== env.STORYBLOK_PREVIEW_SECRET) {
    console.warn("Draft mode attempt with invalid secret", { slug });
    return NextResponse.json({ message: "Invalid token" }, { status: 401 });
  }

  let redirectPath = "/";
  if (slug && slug !== "{SLUG}") {
    const normalized = slug.replace(/^\/+/, "");
    if (normalized && normalized !== "home") {
      redirectPath = `/${normalized}`;
    }
  }

  const draft = await draftMode();
  draft.enable();

  let redirectUrl = new URL(redirectPath, request.nextUrl.origin);
  // A slug like `/\host` parses as `//host`, so the redirect must stay on this origin.
  if (redirectUrl.origin !== request.nextUrl.origin) {
    redirectUrl = new URL("/", request.nextUrl.origin);
  }
  // The bridge reads the `_storyblok*` params from the page URL, so they are forwarded.
  for (const [key, value] of searchParams.entries()) {
    if (key === "secret" || key === "slug") {
      continue;
    }
    redirectUrl.searchParams.append(key, value);
  }
  redirectUrl.searchParams.set("_draft", "1");

  const response = NextResponse.redirect(redirectUrl);
  response.headers.set("Cache-Control", "no-store, must-revalidate");
  response.headers.set("Pragma", "no-cache");
  return response;
}
