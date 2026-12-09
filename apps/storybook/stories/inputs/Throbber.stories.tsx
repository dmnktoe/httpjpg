import { Box, Throbber } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "Inputs/Throbber",
  component: Throbber,
  tags: ["autodocs"],
} satisfies Meta<typeof Throbber>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Inline: Story = {
  render: () => (
    <Box css={{ display: "inline-flex", alignItems: "center", gap: "2", fontFamily: "mono" }}>
      <Throbber size="sm" />
      loading …
    </Box>
  ),
};

export const OnDark: Story = {
  render: () => (
    <Box css={{ display: "inline-flex", p: "6", color: "white", bg: "black" }}>
      <Throbber />
    </Box>
  ),
};
