import { ActivityMonitor, SystemWindow } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";

/**
 * Snow Leopard's CPU history for the site: a legend of totals beside black
 * graphs, green commits of the last 14 days and red coding hours of the last 7.
 */
const meta = {
  title: "Widgets/ActivityMonitor",
  component: ActivityMonitor,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: {
    series: [
      {
        title: "Commits — 14 days",
        color: "green",
        points: [3, 0, 5, 8, 2, 0, 0, 4, 12, 6, 1, 0, 7, 3].map((value, index) => ({
          label: dayLabel(index - 13),
          value,
        })),
      },
      {
        title: "Coding hours — 7 days",
        color: "red",
        points: [2.5, 4, 0.5, 6, 3.2, 0, 1.4].map((value, index) => ({
          label: dayLabel(index - 6),
          value,
        })),
      },
    ],
    stats: [
      { label: "Commits", value: "51", color: "green" },
      { label: "Today", value: "3" },
      { label: "Busiest", value: "Fri 27" },
      { label: "Coding", value: "17h 36m", color: "red" },
      { label: "Today", value: "1h 24m" },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 32, background: "linear-gradient(#5b7fa8, #2c4a6e)" }}>
        <SystemWindow label="activity monitor" title="Activity Monitor" css={{ w: "24rem" }}>
          <Story />
        </SystemWindow>
      </div>
    ),
  ],
} satisfies Meta<typeof ActivityMonitor>;

export default meta;

function dayLabel(offset: number): string {
  const day = new Date(Date.UTC(2026, 11, 2 + offset));
  return `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][day.getUTCDay()]} ${day.getUTCDate()}`;
}
type Story = StoryObj<typeof meta>;

export const Week: Story = {};
