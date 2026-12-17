import { FeedPanel } from "@httpjpg/ui/feed-panel";

import preview from "#.storybook/preview";

import { MOCK_FEED_POSTS } from "../shared/storybook-fixtures";

/**
 * The latest feed posts in a Mac OS X Snow Leopard window. It slides through a
 * post's images, then brings the next post up from below, and links to the
 * feed as a whole. It keeps its own light colours whatever the page theme.
 */
const meta = preview.meta({
  title: "Widgets/FeedPanel",
  component: FeedPanel,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    href: { control: "text", description: "Where a click leads" },
    label: {
      control: "text",
      description: "Window title",
      table: { defaultValue: { summary: "feed" } },
    },
    interval: {
      control: { type: "number", step: 500 },
      description: "Milliseconds each image stays",
      table: { defaultValue: { summary: "4000" } },
    },
  },
  args: {
    href: "/feed",
    interval: 4000,
    items: MOCK_FEED_POSTS.map(({ id, images, caption }) => ({
      id,
      images,
      caption,
    })),
  },
});

export const Default = meta.story();

export const Fast = meta.story({
  args: { interval: 1500 },
});

export const SinglePost = meta.story({
  args: {
    items: [MOCK_FEED_POSTS[1]].map(({ id, images, caption }) => ({
      id,
      images,
      caption,
    })),
  },
});
