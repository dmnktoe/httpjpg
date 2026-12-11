import { FeedViewToggle } from "@httpjpg/ui";
import { useState } from "react";

import preview from "#.storybook/preview";

/**
 * Switches the feed between `grid` and `list`. In `auto` neither option is
 * pressed: the viewport marks one, list on a phone and grid from `md` up.
 */
const meta = preview.meta({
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
    onViewChange: {
      action: "viewChange",
      description: "Called with `grid` or `list`",
    },
  },
  args: { view: "auto", onViewChange: () => {} },
});

export const Auto = meta.story();

export const Grid = meta.story({
  args: { view: "grid" },
});

export const List = meta.story({
  args: { view: "list" },
});

export const Interactive = meta.story({
  render: function InteractiveStory() {
    const [view, setView] = useState<"auto" | "grid" | "list">("auto");
    return <FeedViewToggle view={view} onViewChange={setView} />;
  },
});
