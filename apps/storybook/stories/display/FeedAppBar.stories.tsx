import { Box, FeedAppBar } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "Display/FeedAppBar",
  component: FeedAppBar,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <Box css={{ maxW: "30rem", mx: "auto" }}>
        <Story />
      </Box>
    ),
  ],
  argTypes: {
    children: { control: "text", description: "Title in the middle of the bar" },
    back: { control: "object", description: "Draws a back button on the left" },
  },
  args: { children: "httpjpg", back: { href: "/", label: "home" } },
} satisfies Meta<typeof FeedAppBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithBack: Story = {};

export const TitleOnly: Story = {
  args: { back: undefined },
};
