import { Box, Throbber } from "@httpjpg/ui";

import preview from "#.storybook/preview";

const meta = preview.meta({
  title: "Inputs/Throbber",
  component: Throbber,
  tags: ["autodocs"],
});

/** Battlelog's loading bars at the sprite's own 32px. */
export const Default = meta.story();

/** On a line of text, as in the feed's "load more" and the search palette. */
export const Inline = meta.story({
  render: () => (
    <Box
      css={{
        display: "inline-flex",
        alignItems: "center",
        gap: "2",
        fontFamily: "mono",
      }}
    >
      <Throbber size="sm" />
      loading …
    </Box>
  ),
});

/** The sprite is a mask, so it takes the text colour on a dark page too. */
export const OnDark = meta.story({
  render: () => (
    <Box css={{ display: "inline-flex", p: "6", color: "white", bg: "black" }}>
      <Throbber />
    </Box>
  ),
});
