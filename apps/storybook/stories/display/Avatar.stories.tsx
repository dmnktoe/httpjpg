import { Avatar, Box } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

import { OPTIMIZED_IMAGES } from "../shared/storybook-fixtures";

/**
 * Round author picture for the feed. Without `src` it shows the first letter of
 * `name` in `pageFg`.
 */
const meta = {
  title: "Display/Avatar",
  component: Avatar,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    name: { control: "text", description: "Alt text, and the letter shown without an image" },
    src: { control: "text", description: "Image URL" },
    size: {
      control: "inline-radio",
      options: ["sm", "lg"],
      description: "`sm` beside a post, `lg` in the profile header",
      table: { defaultValue: { summary: "sm" } },
    },
    ring: { control: "boolean", description: "Draws a turning ring around the image" },
  },
  args: { name: "httpjpg", src: OPTIMIZED_IMAGES.portrait, size: "sm", ring: false },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Large: Story = {
  args: { size: "lg" },
};

export const Ringed: Story = {
  args: { size: "lg", ring: true },
};

export const Initial: Story = {
  args: { src: undefined },
};

export const Sizes: Story = {
  render: (args) => (
    <Box css={{ display: "flex", alignItems: "center", gap: "4" }}>
      <Avatar {...args} size="sm" />
      <Avatar {...args} size="lg" />
      <Avatar {...args} size="lg" ring />
      <Avatar name={args.name} size="lg" />
    </Box>
  ),
};
