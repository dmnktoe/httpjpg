import { TweetBird } from "@httpjpg/ui";

import preview from "#.storybook/preview";

/**
 * The bluebird shared by the X client window and its dock tile. It is an SVG
 * group drawn in the dock's 128-unit box, so it needs an `<svg>` around it;
 * `chirping` opens the beak with sound marks while posts are unread (still for
 * reduced motion).
 */
const meta = preview.meta({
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
});

export const Perched = meta.story();

export const Chirping = meta.story({
  args: { chirping: true },
});
