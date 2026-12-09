import { TweetBird } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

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
