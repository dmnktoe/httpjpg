import { Box, Throbber } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "Inputs/Throbber",
  component: Throbber,
  tags: ["autodocs"],
} satisfies Meta<typeof Throbber>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Battlelog's loading bars at the sprite's own 32px.
 */
export const Default: Story = {};

/**
 * On a line of text, as in the feed's "load more" and the search palette.
 */
export const Inline: Story = {
  render: () => (
    <Box css={{ display: "inline-flex", alignItems: "center", gap: "2", fontFamily: "mono" }}>
      <Throbber size="sm" />
      loading …
    </Box>
  ),
};

/**
 * The sprite is a mask, so it takes the text colour on a dark page too.
 */
export const OnDark: Story = {
  render: () => (
    <Box css={{ display: "inline-flex", p: "6", color: "white", bg: "black" }}>
      <Throbber />
    </Box>
  ),
};
