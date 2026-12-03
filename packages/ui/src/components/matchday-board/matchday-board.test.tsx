import { render, screen, within } from "@testing-library/react";

import { MatchdayBoard, type MatchdayNext, type MatchdayResult } from "./matchday-board";

const NEXT: MatchdayNext = {
  home: { name: "S04", crest: "data:image/png;base64,AA" },
  away: { name: "Köln", crest: null },
  competition: "Bundesliga",
  kickoff: "Sat 21 Nov · 18:30",
};

const LAST: MatchdayResult = {
  home: { name: "Hoffenheim" },
  away: { name: "S04" },
  homeGoals: 2,
  awayGoals: 1,
  outcome: "loss",
};

const HOUR = 60 * 60 * 1000;

describe("MatchdayBoard", () => {
  it("counts down to the next kick-off on split-flap digits", () => {
    const { container } = render(
      <MatchdayBoard
        club="FC Schalke 04"
        next={NEXT}
        remaining={3 * 24 * HOUR + 4 * HOUR + 12 * 60 * 1000 + 59 * 1000}
      />,
    );

    const timer = screen.getByRole("timer");
    expect(timer).toHaveAccessibleName("3 days, 4 hours, 12 minutes until kick-off");
    const digits = [...container.querySelectorAll("[data-matchday-flap]")].map(
      (flap) => flap.textContent,
    );
    expect(digits.join("")).toBe("03041259");

    const next = screen.getByRole("region", { name: "Next match" });
    expect(within(next).getByText("next match · Bundesliga")).toBeInTheDocument();
    expect(within(next).getByText("S04")).toBeInTheDocument();
    expect(within(next).getByText("Köln")).toBeInTheDocument();
    expect(within(next).getByText("Sat 21 Nov · 18:30")).toBeInTheDocument();
    expect(next.querySelectorAll("img")).toHaveLength(1);
  });

  it("lights the lamp on matchday and blinks it while the match is on", () => {
    const { container, rerender } = render(
      <MatchdayBoard club="FC Schalke 04" next={NEXT} remaining={2 * HOUR} matchday />,
    );

    const board = container.querySelector("[data-matchday-board]");
    expect(board).toHaveAttribute("data-lamp", "matchday");
    expect(screen.getByText("matchday")).toBeInTheDocument();

    rerender(<MatchdayBoard club="FC Schalke 04" next={NEXT} remaining={-HOUR} live matchday />);

    expect(board).toHaveAttribute("data-lamp", "live");
    expect(screen.getByText("on now · Bundesliga")).toBeInTheDocument();
    expect(screen.queryByRole("timer")).toBeNull();
    expect(container.querySelector("[data-matchday-live]")).toHaveTextContent("live");
  });

  it("calls it full time once the kick-off has passed and the match is over", () => {
    render(<MatchdayBoard club="FC Schalke 04" next={NEXT} remaining={-4 * HOUR} />);

    expect(screen.getByText("full time")).toBeInTheDocument();
    expect(screen.queryByRole("timer")).toBeNull();
  });

  it("shows the last result in the colour of its outcome and the table with its trend", () => {
    render(
      <MatchdayBoard
        club="FC Schalke 04"
        last={LAST}
        standing={{ position: 17, points: 6, trend: "down" }}
      />,
    );

    const last = screen.getByRole("region", { name: "Last result" });
    expect(within(last).getByText("last · loss")).toBeInTheDocument();
    expect(within(last).getByText("2:1")).toHaveAttribute("data-tone", "loss");
    expect(within(last).getByText("Hoffenheim – S04")).toBeInTheDocument();

    const table = screen.getByRole("region", { name: "Table" });
    expect(within(table).getByText("6 pts")).toBeInTheDocument();
    expect(within(table).getByLabelText("down")).toHaveTextContent("▼");
  });

  it("says when no fixture is known and waits quietly while loading", () => {
    const { rerender } = render(<MatchdayBoard club="FC Schalke 04" />);

    expect(screen.getByText("no fixture yet")).toBeInTheDocument();
    expect(screen.getAllByText("–")).toHaveLength(2);

    rerender(<MatchdayBoard club="FC Schalke 04" loading />);

    expect(screen.queryByText("no fixture yet")).toBeNull();
    expect(screen.getByText("· · ·")).toBeInTheDocument();
  });

  it("links the club to its site in a new tab", () => {
    render(<MatchdayBoard club="FC Schalke 04" href="https://schalke04.de" />);

    const link = screen.getByRole("link", { name: "FC Schalke 04" });
    expect(link).toHaveAttribute("href", "https://schalke04.de");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
