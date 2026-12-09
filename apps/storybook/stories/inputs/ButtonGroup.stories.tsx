import { Button, ButtonGroup } from "@httpjpg/ui";

import preview from "#.storybook/preview";

const meta = preview.meta({
  title: "Inputs/ButtonGroup",
  component: ButtonGroup,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  argTypes: {
    gap: {
      control: { type: "text" as const },
      table: { defaultValue: { summary: "3" } },
    },
    direction: {
      control: { type: "radio" as const },
      options: ["row", "column"],
      table: { defaultValue: { summary: "row" } },
    },
    align: {
      control: { type: "select" as const },
      options: ["start", "center", "end"],
      table: { defaultValue: { summary: "center" } },
    },
    justify: {
      control: { type: "select" as const },
      options: ["start", "center", "end", "between"],
      table: { defaultValue: { summary: "start" } },
    },
    wrap: {
      control: { type: "boolean" as const },
      table: { defaultValue: { summary: "true" } },
    },
    stretch: {
      control: { type: "boolean" as const },
      table: { defaultValue: { summary: "false" } },
    },
  },
  args: {
    children: [
      <Button key="primary">Get in touch</Button>,
      <Button key="secondary" variant="secondary">
        See the work
      </Button>,
    ],
  },
});

export const Playground = meta.story();

export const Column = meta.story({
  args: { direction: "column", align: "start" },
});

export const Centered = meta.story({
  args: { justify: "center" },
});

export const Stretched = meta.story({
  args: { stretch: true },
});

export const MixedSizes = meta.story({
  args: {
    children: [
      <Button key="lg" size="lg">
        Large
      </Button>,
      <Button key="md" variant="secondary">
        Medium
      </Button>,
      <Button key="sm" variant="secondary" size="sm">
        Small
      </Button>,
    ],
  },
});
