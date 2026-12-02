import { fireEvent, render, screen } from "@testing-library/react";

import { type CalendarDay, CalendarMonth } from "./calendar-month";

function day(iso: string, overrides: Partial<CalendarDay> = {}): CalendarDay {
  return { iso, day: Number(iso.slice(8)), inMonth: true, today: false, marks: [], ...overrides };
}

const WEEK = [
  day("2026-11-30", { inMonth: false }),
  day("2026-12-01"),
  day("2026-12-02", { today: true, marks: ["post", "work"] }),
  day("2026-12-03"),
  day("2026-12-04"),
  day("2026-12-05"),
  day("2026-12-06"),
];

describe("CalendarMonth", () => {
  it("draws the days with today, the neighbours' days and dots for entries", () => {
    const { container } = render(
      <CalendarMonth
        title="December 2026"
        weekdays={["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]}
        weeks={[WEEK]}
        selected="2026-12-02"
        onSelect={() => {}}
        onPrevious={() => {}}
        onNext={() => {}}
        onToday={() => {}}
      />,
    );

    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-calendar-grid] > [aria-hidden]")).toHaveLength(7);
    const today = screen.getByRole("button", { name: "2026-12-02, 2 entries" });
    expect(today).toHaveAttribute("data-today");
    expect(today).toHaveAttribute("aria-pressed", "true");
    expect(today.querySelectorAll("[data-mark]")).toHaveLength(2);
    expect(container.querySelector('[data-calendar-day="2026-11-30"]')).toHaveAttribute("data-out");
  });

  it("selects a day and steps through months", () => {
    const onSelect = vi.fn();
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const onToday = vi.fn();
    render(
      <CalendarMonth
        title="December 2026"
        weekdays={[]}
        weeks={[WEEK]}
        selected={null}
        onSelect={onSelect}
        onPrevious={onPrevious}
        onNext={onNext}
        onToday={onToday}
      >
        <p>agenda</p>
      </CalendarMonth>,
    );

    fireEvent.click(screen.getByRole("button", { name: "2026-12-04" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));

    expect(onSelect).toHaveBeenCalledWith("2026-12-04");
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(onNext).toHaveBeenCalledOnce();
    expect(onToday).toHaveBeenCalledOnce();
    expect(screen.getByText("agenda")).toBeInTheDocument();
  });
});
