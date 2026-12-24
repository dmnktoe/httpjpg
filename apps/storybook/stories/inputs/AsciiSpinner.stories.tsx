import { AsciiSpinner, Box } from "@httpjpg/ui";

import preview from "#.storybook/preview";

const meta = preview.meta({
  title: "Inputs/AsciiSpinner",
  component: AsciiSpinner,
  tags: ["autodocs"],
});

/** One character that turns in place; it stands still for reduced motion. */
export const Default = meta.story({
  render: () => (
    <Box as="span" aria-hidden="true" css={{ fontFamily: "mono" }}>
      <AsciiSpinner />
    </Box>
  ),
});

/** Before a line of text, as in the footer while the status lines load. */
export const Inline = meta.story({
  render: () => (
    <Box css={{ display: "inline-flex", gap: "2", fontFamily: "mono", fontSize: "sm" }}>
      <Box as="span" aria-hidden="true">
        <AsciiSpinner />
      </Box>
      loading …
    </Box>
  ),
});
