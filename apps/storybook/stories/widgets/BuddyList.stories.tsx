import { BuddyList } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

/**
 * The messenger: a lime jelly skin in the manner of the 2000s instant
 * messengers. The visitor as `guest`, then one buddy with a status bubble
 * (Online · Away · Busy · Offline), the game they play or their status line.
 * Buzz shakes the window; nothing is sent.
 */
const meta = {
  title: "Widgets/BuddyList",
  component: BuddyList,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    status: { control: "inline-radio", options: ["online", "idle", "dnd", "offline"] },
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
} satisfies Meta<typeof BuddyList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playing: Story = {};

export const StatusLine: Story = {
  args: { status: "idle", activity: null, message: "☕ back in five" },
};

export const Offline: Story = {
  args: { status: "offline", activity: null },
};
