"use client";

import { StoryblokBlock } from "@httpjpg/storyblok-ui";
import { type PageScaleSource, parsePageScale, useHasMounted } from "@httpjpg/ui";
import { type Story, useStoryblokState } from "@storyblok/react";

import { ThemeSync } from "@/components/ui/theme-sync";

export interface StoryblokLiveProps {
  story: Story;
}

export function StoryblokLive({ story: initialStory }: StoryblokLiveProps) {
  const hasMounted = useHasMounted();
  const story = useStoryblokState(initialStory);

  if (!story?.content) {
    return null;
  }

  const content = story.content as PageScaleSource & {
    isDark?: boolean;
    component?: string;
    accentColor?: string;
  };
  const theme = content.isDark ? "dark" : "light";
  const isWork = content.component === "work";
  const accent = isWork ? content.accentColor : null;
  const scale = isWork ? parsePageScale(content) : null;

  return (
    <>
      <ThemeSync theme={theme} accent={accent} scale={scale} />
      {hasMounted ? <StoryblokBlock block={story.content} /> : null}
    </>
  );
}
