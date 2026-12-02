import { type PageScale, type PageScaleSource, parsePageScale } from "@httpjpg/ui";
import { draftMode, headers } from "next/headers";

import { splitLocaleSlug, storyLocale } from "./locale";
import { readPageStory } from "./queries/work";
import { STORYBLOK_EDITOR_HEADER } from "./storyblok-editor";
import { STORYBLOK_SLUGS } from "./storyblok-slugs";

export type PageTheme = "light" | "dark";

const INTERNAL_PREFIXES = ["__nextjs", "_next", ".well-known", "api/"];

export function isInternalSlug(slug: string): boolean {
  if (INTERNAL_PREFIXES.some((p) => slug.startsWith(p))) {
    return true;
  }
  return slug.includes("/.well-known/");
}

interface PageStoryContent extends PageScaleSource {
  isDark?: boolean;
  component?: string;
  accentColor?: unknown;
  language?: unknown;
}

export async function getPageTheme(): Promise<PageTheme> {
  try {
    const story = await loadCurrentStory();
    return story?.content?.isDark ? "dark" : "light";
  } catch {
    return "light";
  }
}

export async function getPageAccent(): Promise<string | null> {
  try {
    const story = await loadCurrentStory();
    if (story?.content?.component !== "work") {
      return null;
    }
    const raw = story.content.accentColor;
    return typeof raw === "string" && raw.trim() ? raw : null;
  } catch {
    return null;
  }
}

export async function getPageScale(): Promise<PageScale | null> {
  try {
    const story = await loadCurrentStory();
    return workPageScale(story?.content);
  } catch {
    return null;
  }
}

export async function getPageLocale(): Promise<string | null> {
  try {
    const story = await loadCurrentStory();
    return storyLocale(story?.content) ?? null;
  } catch {
    return null;
  }
}

export function workPageScale(content: PageStoryContent | null | undefined): PageScale | null {
  return content?.component === "work" ? parsePageScale(content) : null;
}

async function loadCurrentStory(): Promise<{ content?: PageStoryContent } | null> {
  const reqHeaders = await headers();
  if (reqHeaders.get(STORYBLOK_EDITOR_HEADER) === "1") {
    return null;
  }
  const pathname = reqHeaders.get("x-pathname") ?? "/";
  const trimmed = pathname.replace(/^\/+|\/+$/g, "");
  const { slug: localeSlug } = splitLocaleSlug(trimmed ? trimmed.split("/") : []);
  const slug = localeSlug || STORYBLOK_SLUGS.HOME;
  if (isInternalSlug(slug)) {
    return null;
  }
  const { isEnabled } = await draftMode();
  const fetchDraft = isEnabled || process.env.NODE_ENV === "development";
  return readPageStory(slug, { draft: fetchDraft });
}
