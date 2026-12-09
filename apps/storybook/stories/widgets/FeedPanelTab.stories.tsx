import { FeedPanelTab } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "Widgets/FeedPanelTab",
  component: FeedPanelTab,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    onOpen: { action: "open", description: "Brings the closed window back" },
    label: { control: "text", table: { defaultValue: { summary: "feed" } } },
  },
  args: { onOpen: () => {}, label: "feed" },
} satisfies Meta<typeof FeedPanelTab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
