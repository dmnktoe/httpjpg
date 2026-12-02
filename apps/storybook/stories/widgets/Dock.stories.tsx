import { FeedPanelMiniature } from "@httpjpg/ui";
import { Dock } from "@httpjpg/ui/dock";
import type { Meta, StoryObj } from "@storybook/react";

import { MOCK_FEED_POSTS } from "../shared/storybook-fixtures";

/**
 * The Snow Leopard dock that holds minimized floating widgets. Items grow with
 * the pointer's distance, show their label above, and bounce before `onOpen`.
 * Imported from `@httpjpg/ui/dock`, not the barrel.
 */
const meta = {
  title: "Widgets/Dock",
  component: Dock,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    items: { control: false, description: "Minimized windows, left to right" },
    onOpen: { action: "open", description: "Restores the item with this id" },
    label: {
      control: "text",
      description: "Accessible name of the shelf",
      table: { defaultValue: { summary: "Dock" } },
    },
  },
  args: {
    onOpen: () => {},
    items: [
      {
        id: "feed",
        label: "feed",
        content: <FeedPanelMiniature image={MOCK_FEED_POSTS[0].images[0]} />,
      },
    ],
  },
} satisfies Meta<typeof Dock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SeveralItems: Story = {
  args: {
    items: MOCK_FEED_POSTS.map((post) => ({
      id: post.id,
      label: post.caption,
      content: <FeedPanelMiniature image={post.images[0]} />,
    })),
  },
};

/** The slot a window is still pouring into stays empty until the genie lands. */
export const Arriving: Story = {
  args: {
    items: [
      { id: "feed", label: "feed", content: <FeedPanelMiniature />, empty: true },
      {
        id: "pics",
        label: "pics",
        content: <FeedPanelMiniature image={MOCK_FEED_POSTS[1].images[0]} />,
      },
    ],
  },
};
