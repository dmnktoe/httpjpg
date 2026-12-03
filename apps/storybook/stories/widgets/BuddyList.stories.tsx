import { BuddyList, SystemWindow } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

/**
 * The buddy list: the visitor as `guest`, then one buddy with a status gem
 * (Available · Away · Busy · Offline), the game they play or their status line.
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
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 32, background: "linear-gradient(#5b7fa8, #2c4a6e)" }}>
        <SystemWindow label="buddy list" title="Buddy List" css={{ w: "15rem" }}>
          <Story />
        </SystemWindow>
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
