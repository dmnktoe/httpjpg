"use server";

import "@/lib/storyblok";
import { StoryblokBlock } from "@httpjpg/storyblok-ui";
import type { LivePreviewStory } from "@storyblok/react";
import { draftMode } from "next/headers";
import type { ReactNode } from "react";

import { ThemeSync } from "@/components/ui/theme-sync";
import { workPageScale } from "@/lib/page-theme";
import { hasSignedStoryblokToken, type PreviewAccess } from "@/lib/storyblok-preview";

/**
 * Renders a story the Visual Editor sent, on the server. A Server Action is a public
 * endpoint: anyone who has its id can post any story to it. So it renders only for
 * draft mode, `pnpm dev`, or a request Storyblok signed (`access`, checked again here —
 * bound arguments come back from the browser).
 */
export async function renderLiveStory(
  access: PreviewAccess,
  story: LivePreviewStory,
): Promise<ReactNode> {
  if (!(await mayRenderLive(access))) {
    throw new Error("Live preview needs draft mode or a request Storyblok signed.");
  }
  const content = story.content;
  if (!content) {
    return null;
  }
  const isWork = content.component === "work";
  const accent = isWork && typeof content.accentColor === "string" ? content.accentColor : null;
  return (
    <>
      <ThemeSync
        theme={content.isDark ? "dark" : "light"}
        accent={accent}
        scale={workPageScale(content)}
      />
      <StoryblokBlock block={content} />
    </>
  );
}

async function mayRenderLive(access: PreviewAccess): Promise<boolean> {
  const { isEnabled } = await draftMode();
  if (isEnabled || process.env.NODE_ENV === "development") {
    return true;
  }
  return hasSignedStoryblokToken(access);
}
