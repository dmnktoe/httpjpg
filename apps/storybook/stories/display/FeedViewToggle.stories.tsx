import { FeedViewToggle } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

/**
 * Switches the feed between `grid` and `list`. In `auto` neither option is
 * pressed: the viewport marks one, list on a phone and grid from `md` up.
 */
const meta = {
  title: "Display/FeedViewToggle",
  component: FeedViewToggle,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  argTypes: {
    view: {
      control: "inline-radio",
      options: ["auto", "grid", "list"],
      description: "The chosen view; `auto` lets the viewport pick",
    },
    onViewChange: { action: "viewChange", description: "Called with `grid` or `list`" },
  },
  args: { view: "auto", onViewChange: () => {} },
} satisfies Meta<typeof FeedViewToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Auto: Story = {};

export const Grid: Story = {
  args: { view: "grid" },
};

export const List: Story = {
  args: { view: "list" },
};

export const Interactive: Story = {
  render: function InteractiveStory() {
    const [view, setView] = useState<"auto" | "grid" | "list">("auto");
    return <FeedViewToggle view={view} onViewChange={setView} />;
  },
};
