import { Box, Button, Callout } from "@httpjpg/ui";

import preview from "#.storybook/preview";

const TONES = ["neutral", "info", "success", "warning", "danger", "brutalist"] as const;

const meta = preview.meta({
  title: "Display/Callout",
  component: Callout,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  argTypes: {
    tone: {
      control: { type: "select" as const },
      options: TONES,
      table: { defaultValue: { summary: "neutral" } },
    },
    align: {
      control: { type: "select" as const },
      options: ["start", "center"],
      table: { defaultValue: { summary: "start" } },
    },
  },
});

export const Playground = meta.story({
  args: {
    tone: "neutral",
    title: "Note",
    children: "Callouts pull attention without stealing the spotlight from the surrounding prose.",
  },
});

export const WithCta = meta.story({
  args: {
    tone: "info",
    title: "Want to work together?",
    children: "Currently booking projects for early next quarter.",
    action: <Button>Get in touch</Button>,
  },
});

export const Tones = meta.story({
  args: { tone: "neutral", children: "" },
  render: () => (
    <Box css={{ display: "flex", flexDirection: "column", gap: "4" }}>
      {TONES.map((tone) => (
        <Callout key={tone} tone={tone} title={tone[0].toUpperCase() + tone.slice(1)}>
          The quick brown fox jumps over the lazy dog.
        </Callout>
      ))}
    </Box>
  ),
});

export const Centered = meta.story({
  args: {
    tone: "brutalist",
    title: "Section break",
    align: "center",
    children: "Centered layout makes a louder visual stop.",
  },
});

export const TitleOnly = meta.story({
  args: {
    tone: "warning",
    title: "Heads up — this is shipping soon.",
    children: "",
  },
});
