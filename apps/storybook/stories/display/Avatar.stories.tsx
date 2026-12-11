import { Avatar, Box } from "@httpjpg/ui";

import preview from "#.storybook/preview";

import { OPTIMIZED_IMAGES } from "../shared/storybook-fixtures";

/**
 * Round author picture for the feed. Without `src` it shows the first letter of
 * `name` in `pageFg`.
 */
const meta = preview.meta({
  title: "Display/Avatar",
  component: Avatar,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    name: {
      control: "text",
      description: "Alt text, and the letter shown without an image",
    },
    src: { control: "text", description: "Image URL" },
    size: {
      control: "inline-radio",
      options: ["sm", "lg"],
      description: "`sm` beside a post, `lg` in the profile header",
      table: { defaultValue: { summary: "sm" } },
    },
    ring: {
      control: "boolean",
      description: "Draws a turning ring around the image",
    },
  },
  args: {
    name: "httpjpg",
    src: OPTIMIZED_IMAGES.portrait,
    size: "sm",
    ring: false,
  },
});

export const Default = meta.story();

export const Large = meta.story({
  args: { size: "lg" },
});

export const Ringed = meta.story({
  args: { size: "lg", ring: true },
});

export const Initial = meta.story({
  args: { src: undefined },
});

export const Sizes = meta.story({
  render: (args) => (
    <Box css={{ display: "flex", alignItems: "center", gap: "4" }}>
      <Avatar {...args} size="sm" />
      <Avatar {...args} size="lg" />
      <Avatar {...args} size="lg" ring />
      <Avatar name={args.name} size="lg" />
    </Box>
  ),
});
