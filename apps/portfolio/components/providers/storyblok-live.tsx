import type { Story } from "@storyblok/react";
import { StoryblokPreview } from "@storyblok/react/rsc";

import { renderLiveStory } from "@/lib/storyblok-live";
import { type PageSearchParams, previewAccess } from "@/lib/storyblok-preview";

export interface StoryblokLiveProps {
  story: Story;
  search: PageSearchParams;
  relations: readonly string[];
}

export function StoryblokLive({ story, search, relations }: StoryblokLiveProps) {
  return (
    <StoryblokPreview
      story={story}
      renderContent={renderLiveStory.bind(null, previewAccess(search))}
      bridgeOptions={{ resolveRelations: [...relations] }}
    />
  );
}
