import { renderStoryblokRichText } from "@httpjpg/storyblok-richtext";
import { type StoryblokImage, toSlideshowImages, workTagLabels } from "@httpjpg/storyblok-utils";

export interface WorkStory {
  uuid?: string;
  name: string;
  slug: string;
  full_slug: string;
  content?: {
    title?: string;
    description?: unknown;
    images?: StoryblokImage[];
    video_posters?: StoryblokImage[];
    tags?: string[];
    date?: string;
    date_end?: string;
  };
}

const BASE_URL = "/work";

// Chips come from `content.tags`, never from `tag_list`, which is the header nav's Projects/Websites axis.
export function toWorkCardProps(story: WorkStory) {
  const title = story.content?.title || story.name;
  const tags = workTagLabels(story.content?.tags);
  return {
    slug: story.slug,
    title,
    description: story.content?.description
      ? renderStoryblokRichText(story.content.description as never)
      : undefined,
    images: toSlideshowImages(story.content?.images ?? [], title, story.content?.video_posters),
    date: story.content?.date,
    dateEnd: story.content?.date_end,
    baseUrl: BASE_URL,
    tags: tags.length ? tags : undefined,
  };
}

export function parseCols(value: string | undefined): number | undefined {
  if (!value) {
    return undefined;
  }
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

// Unresolved relations (UUIDs, e.g. an unpublished work) are skipped.
export function resolveStories(items: Array<string | WorkStory> | undefined): WorkStory[] {
  return (items ?? []).filter(isStory);
}

function isStory(item: string | WorkStory): item is WorkStory {
  return typeof item === "object" && item !== null;
}
