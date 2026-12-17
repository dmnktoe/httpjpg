import { BuddyList } from "@httpjpg/ui/buddy-list";

import preview from "#.storybook/preview";

/**
 * The messenger: a lime jelly skin in the manner of the 2000s instant
 * messengers. The visitor as `guest`, then one buddy with a status bubble
 * (Online · Away · Busy · Offline), the game they play or their status line.
 * Buzz shakes the window; nothing is sent.
 */
const meta = preview.meta({
  title: "Widgets/BuddyList",
  component: BuddyList,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["online", "idle", "dnd", "offline"],
    },
  },
  args: {
    name: "Domenik",
    status: "online",
    activity: { text: "Playing Elden Ring", meta: "1h 12m" },
    onMinimize: () => {},
    onClose: () => {},
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 32, background: "linear-gradient(#5b7fa8, #2c4a6e)" }}>
        <div style={{ width: "15rem" }}>
          <Story />
        </div>
      </div>
    ),
  ],
});

export const Playing = meta.story();

export const StatusLine = meta.story({
  args: { status: "idle", activity: null, message: "☕ back in five" },
});

export const Offline = meta.story({
  args: { status: "offline", activity: null },
});
