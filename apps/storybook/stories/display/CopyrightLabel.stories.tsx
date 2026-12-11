import { Box, CopyrightLabel } from "@httpjpg/ui";

import preview from "#.storybook/preview";

const POSITIONS = ["below", "overlay", "inline-black", "inline-white"] as const;

/** Media credit. Prepends © unless present; `source` is a second line; inline positions rotate it. */
const meta = preview.meta({
  title: "Display/CopyrightLabel",
  component: CopyrightLabel,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  argTypes: {
    text: {
      control: "text",
      description: "Credit line; © is prepended unless the string already starts with it",
    },
    source: {
      control: "text",
      description: "Asset source, shown on its own line below the copyright",
    },
    position: {
      control: { type: "select" as const },
      options: POSITIONS,
      table: { defaultValue: { summary: "below" } },
    },
  },
  args: {
    text: "2025 Studio Name",
    source: "",
    position: "below",
  },
});

export const Below = meta.story();

export const WithSource = meta.story({
  args: {
    text: "2025 Blender Foundation",
    source: "peach.blender.org",
  },
});

export const Overlay = meta.story({
  args: { position: "overlay" },
  render: (args) => (
    <Box css={{ position: "relative", w: "320px", h: "180px", bg: "neutral.700" }}>
      <CopyrightLabel {...args} />
    </Box>
  ),
});

export const InlineWhite = meta.story({
  args: { position: "inline-white" },
  render: (args) => (
    <Box css={{ position: "relative", w: "320px", h: "180px", bg: "neutral.800" }}>
      <CopyrightLabel {...args} />
    </Box>
  ),
});

export const InlineBlack = meta.story({
  args: { position: "inline-black" },
  render: (args) => (
    <Box css={{ position: "relative", w: "320px", h: "180px", bg: "neutral.200" }}>
      <CopyrightLabel {...args} />
    </Box>
  ),
});

export const SourceOnly = meta.story({
  args: { text: "", source: "a.storyblok.com" },
});
