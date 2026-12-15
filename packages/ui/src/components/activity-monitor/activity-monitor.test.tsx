import { render, screen } from "@testing-library/react";

import { ActivityMonitor } from "./activity-monitor";

describe("ActivityMonitor", () => {
  it("draws a bar per point and names the graph by its values", () => {
    const { container } = render(
      <ActivityMonitor
        series={[
          {
            title: "Commits — 14 days",
            color: "green",
            points: [
              { label: "Mon 30", value: 2 },
              { label: "Tue 1", value: 4 },
            ],
          },
        ]}
        stats={[{ label: "Commits", value: "6", color: "green" }]}
      />,
    );

    expect(
      screen.getByRole("img", { name: "Commits — 14 days: Mon 30 2, Tue 1 4" }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("[data-activity-series=green] rect")).toHaveLength(2);
    expect(screen.getByText("Commits — 14 days")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(screen.getByText("Tue 1")).toBeInTheDocument();
  });

  it("takes two stats with the same label, today's commits and today's hours", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ActivityMonitor
        series={[]}
        stats={[
          { label: "Today", value: "3" },
          { label: "Today", value: "2h 10m" },
        ]}
      />,
    );

    expect(screen.getAllByText("Today")).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("dims while loading", () => {
    const { container } = render(<ActivityMonitor series={[]} stats={[]} loading />);
    expect(container.firstElementChild).toHaveAttribute("data-loading");
  });
});
