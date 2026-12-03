import { type CalendarDay, CalendarMonth, SystemWindow } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

/**
 * The calendar's month: six weeks from Monday, today in red, the selected day
 * in the selection blue, a dot per post (pink) or work (blue). The agenda below
 * comes in as children.
 */
const meta = {
  title: "Widgets/CalendarMonth",
  component: CalendarMonth,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof CalendarMonth>;

export default meta;

function weeks(): CalendarDay[][] {
  const start = Date.UTC(2026, 10, 30);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const date = new Date(start + (week * 7 + weekday) * 86_400_000);
      const iso = date.toISOString().slice(0, 10);
      return {
        iso,
        day: date.getUTCDate(),
        inMonth: date.getUTCMonth() === 11,
        today: iso === "2026-12-02",
        marks: iso === "2026-12-02" ? ["post", "work"] : iso === "2026-12-12" ? ["post"] : [],
      } satisfies CalendarDay;
    }),
  );
}

function Calendar() {
  const [selected, setSelected] = useState("2026-12-02");
  return (
    <SystemWindow label="calendar" title="Calendar" css={{ w: "17rem" }}>
      <CalendarMonth
        title="December 2026"
        weekdays={["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]}
        weeks={weeks()}
        selected={selected}
        onSelect={setSelected}
        onPrevious={() => {}}
        onNext={() => {}}
        onToday={() => setSelected("2026-12-02")}
      >
        <p style={{ margin: 0, padding: "6px 8px", fontSize: 10 }}>{selected}</p>
      </CalendarMonth>
    </SystemWindow>
  );
}

export const InAWindow: StoryObj = {
  render: () => (
    <div style={{ padding: 32, background: "linear-gradient(#5b7fa8, #2c4a6e)" }}>
      <Calendar />
    </div>
  ),
};
