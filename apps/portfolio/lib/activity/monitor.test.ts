import { activityStats, codingPoints, commitPoints, dayLabel } from "./monitor";

const PAYLOAD = {
  commits: [
    { date: "2026-11-30", commits: 2 },
    { date: "2026-12-01", commits: 5 },
    { date: "2026-12-02", commits: 1 },
  ],
  coding: [
    { date: "2026-12-01", seconds: 5400 },
    { date: "2026-12-02", seconds: 1800 },
  ],
  profileUrl: null,
};

describe("activity monitor data", () => {
  it("turns days into labelled points", () => {
    expect(commitPoints(PAYLOAD)).toEqual([
      { label: "Mon 30", value: 2 },
      { label: "Tue 1", value: 5 },
      { label: "Wed 2", value: 1 },
    ]);
    expect(codingPoints(PAYLOAD)).toEqual([
      { label: "Tue 1", value: 1.5 },
      { label: "Wed 2", value: 0.5 },
    ]);
    expect(commitPoints(null)).toEqual([]);
  });

  it("sums the legend", () => {
    expect(activityStats(PAYLOAD)).toEqual([
      { label: "Commits", value: "8", color: "green" },
      { label: "Today", value: "1" },
      { label: "Busiest", value: "Tue 1" },
      { label: "Coding", value: "2h 0m", color: "red" },
      { label: "Today", value: "30m" },
    ]);
    expect(
      activityStats({ commits: null, coding: null, profileUrl: null }).map((stat) => stat.value),
    ).toEqual(["0", "0", "—", "—", "—"]);
  });

  it("names a day by weekday and date", () => {
    expect(dayLabel("2026-12-02")).toBe("Wed 2");
  });
});
