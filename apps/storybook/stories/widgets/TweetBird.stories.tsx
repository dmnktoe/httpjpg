import { TweetBird } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

/**
 * The bluebird shared by the X client window and its dock tile. It is an SVG
 * group drawn in the dock's 128-unit box, so it needs an `<svg>` around it;
 * `chirping` opens the beak with sound marks while posts are unread (still for
 * reduced motion).
 */
const meta = {
  title: "Widgets/TweetBird",
  component: TweetBird,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    chirping: {
      control: "boolean",
      description: "Opens the beak with sound marks, as while posts are unread",
    },
  },
  args: { chirping: false },
  decorators: [
    (Story) => (
      <svg viewBox="0 0 128 128" width={128} height={128} role="img" aria-label="Bluebird">
        <Story />
      </svg>
    ),
  ],
} satisfies Meta<typeof TweetBird>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Perched: Story = {};

export const Chirping: Story = {
  args: { chirping: true },
};
