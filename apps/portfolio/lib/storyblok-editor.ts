import type { NextRequest } from "next/server";

export const STORYBLOK_EDITOR_HEADER = "x-storyblok-editor";

export function hasStoryblokEditorParams(searchParams: URLSearchParams): boolean {
  for (const key of searchParams.keys()) {
    if (key === "_storyblok" || key.startsWith("_storyblok_")) {
      return true;
    }
  }
  return false;
}

/** Iframe navigations count too: only Storyblok may frame the site, and it drops `_storyblok*`. */
export function isStoryblokEditorRequest(request: NextRequest): boolean {
  if (hasStoryblokEditorParams(request.nextUrl.searchParams)) {
    return true;
  }
  return request.headers.get("sec-fetch-dest") === "iframe";
}
