import { FeedPanel } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

import { MOCK_FEED_POSTS } from "../shared/storybook-fixtures";

const meta = {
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
    items: MOCK_FEED_POSTS.map(({ id, images, caption }) => ({ id, images, caption })),
  },
} satisfies Meta<typeof FeedPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Fast: Story = {
  args: { interval: 1500 },
};

export const SinglePost: Story = {
  args: { items: [MOCK_FEED_POSTS[1]].map(({ id, images, caption }) => ({ id, images, caption })) },
};
