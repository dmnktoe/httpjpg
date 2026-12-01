import { FeedGrid, FeedPost } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

import { MOCK_FEED_AUTHOR, MOCK_FEED_POSTS } from "../shared/storybook-fixtures";

/**
 * Lays out `FeedPost`s. `list` is one column of whole posts, `grid` three
 * columns of square tiles with the caption on hover — CSS only, through the
 * `data-feed-*` hooks, so both views share one DOM. `auto` is a list on a
 * phone and a grid from `md` up.
 */
const meta = {
  title: "Display/FeedGrid",
  component: FeedGrid,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  argTypes: {
    view: {
      control: "inline-radio",
      options: ["auto", "grid", "list"],
      table: { defaultValue: { summary: "auto" } },
    },
  },
  args: {
    view: "auto",
    children: [...MOCK_FEED_POSTS, ...MOCK_FEED_POSTS].map((post, index) => (
      <FeedPost
        key={`${post.id}-${index}`}
        images={post.images}
        ratio="4/5"
        caption={post.caption}
        date={post.date}
        dateTime={post.dateTime}
        author={MOCK_FEED_AUTHOR}
        href={`/feed/${post.id}`}
      />
    )),
  },
} satisfies Meta<typeof FeedGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Auto: Story = {};

export const Grid: Story = {
  args: { view: "grid" },
};

export const List: Story = {
  args: { view: "list" },
};
