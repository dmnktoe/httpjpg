import { FeedPanelTab } from "@httpjpg/ui";

import preview from "#.storybook/preview";

/** What is left of a closed `FeedPanel`: a small glossy tab that opens it again. */
const meta = preview.meta({
  title: "Widgets/FeedPanelTab",
  component: FeedPanelTab,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    onOpen: { action: "open", description: "Brings the closed window back" },
    label: { control: "text", table: { defaultValue: { summary: "feed" } } },
  },
  args: { onOpen: () => {}, label: "feed" },
});

export const Default = meta.story();
