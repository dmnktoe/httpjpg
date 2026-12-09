import { FeedPanelMiniature } from "@httpjpg/ui";
import { Dock } from "@httpjpg/ui/dock";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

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

/** A window that joins or leaves opens or closes its room instead of resizing the shelf at once. */
export const Joining: Story = {
  render: (args) => <JoiningDock {...args} />,
};

function JoiningDock(props: Parameters<typeof Dock>[0]) {
  const [count, setCount] = useState(1);
  const items = MOCK_FEED_POSTS.slice(0, count).map((post) => ({
    id: post.id,
    label: post.caption,
    content: <FeedPanelMiniature image={post.images[0]} />,
  }));

  return (
    <div style={{ display: "grid", justifyItems: "center", gap: "2rem" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button
          type="button"
          onClick={() => setCount((n) => Math.min(n + 1, MOCK_FEED_POSTS.length))}
        >
          add
        </button>
        <button type="button" onClick={() => setCount((n) => Math.max(n - 1, 1))}>
          remove
        </button>
      </div>
      <Dock {...props} items={items} />
    </div>
  );
}
