import { render } from "@testing-library/react";

import { CalendarMiniature } from "./calendar-miniature";

describe("CalendarMiniature", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("prints the month, the weekday and the day on the visitor's clock", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 3, 10));
    const { container } = render(<CalendarMiniature />);
    const icon = container.querySelector("[data-calendar-miniature] svg");

    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.textContent).toContain("DEC");
    expect(icon?.textContent).toContain("THURSDAY");
    expect(container.querySelector("[data-calendar-day-number]")).toHaveTextContent("3");
    expect(container.querySelector("[data-dock-target]")).not.toBeNull();
    expect(container.querySelector("[data-calendar-seat]")).not.toBeNull();
  });
});
