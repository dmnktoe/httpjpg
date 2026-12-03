import type { Story } from "@storyblok/react";
import { StoryblokPreview } from "@storyblok/react/rsc";

import { renderLiveStory } from "@/lib/storyblok-live";
import { type PageSearchParams, previewAccess } from "@/lib/storyblok-preview";

export interface StoryblokLiveProps {
  story: Story;
  /** The page's query: its Storyblok signature goes along to every live render. */
  search: PageSearchParams;
  /** The relations the story was read with, so a live update keeps them resolved. */
  relations: readonly string[];
}

/** Draft and Visual Editor pages: rendered on the server, again on every edit. */
export function StoryblokLive({ story, search, relations }: StoryblokLiveProps) {
  return (
    <StoryblokPreview
      story={story}
      renderContent={renderLiveStory.bind(null, previewAccess(search))}
      bridgeOptions={{ resolveRelations: [...relations] }}
    />
  );
}
