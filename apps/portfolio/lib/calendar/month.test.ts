import {
  type DatedEntry,
  datedEntries,
  entriesOn,
  entryDay,
  localIso,
  monthTitle,
  monthWeeks,
  shiftMonth,
} from "./month";

const ENTRIES: DatedEntry[] = [
  {
    at: "2026-12-02T09:00:00Z",
    date: "2026-12-02",
    title: "Post",
    href: "/feed/a",
    kind: "post",
    external: false,
  },
  {
    at: "2026-12-02",
    date: "2026-12-02",
    title: "Work",
    href: "/work/b",
    kind: "work",
    external: false,
  },
  {
    at: "2026-11-30",
    date: "2026-11-30",
    title: "Older",
    href: "/feed/c",
    kind: "post",
    external: false,
  },
];

describe("monthWeeks", () => {
  it("lays a month out in six weeks from Monday, with its neighbours' days", () => {
    const weeks = monthWeeks(2026, 11, ENTRIES, "2026-12-02");

    expect(weeks).toHaveLength(6);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0]?.[0]).toMatchObject({
      iso: "2026-11-30",
      day: 30,
      inMonth: false,
      marks: ["post"],
    });
    expect(weeks[0]?.[2]).toMatchObject({
      iso: "2026-12-02",
      inMonth: true,
      today: true,
      marks: ["post", "work"],
    });
    expect(weeks[5]?.[6]?.iso).toBe("2027-01-10");
  });

  it("starts on the first when the month begins on a Monday", () => {
    expect(monthWeeks(2026, 5, [], "")[0]?.[0]?.iso).toBe("2026-06-01");
  });
});

describe("helpers", () => {
  it("finds a day's entries", () => {
    expect(entriesOn(ENTRIES, "2026-12-02").map((entry) => entry.title)).toEqual(["Post", "Work"]);
    expect(entriesOn(ENTRIES, "2026-12-03")).toEqual([]);
  });

  it("names months and steps across years", () => {
    expect(monthTitle(2026, 11)).toBe("December 2026");
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });

  it("writes a local date as an ISO day", () => {
    expect(localIso(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("datedEntries", () => {
  const zone = process.env.TZ;

  afterEach(() => {
    process.env.TZ = zone;
  });

  it("puts an instant on the visitor's day", () => {
    process.env.TZ = "Europe/Berlin";
    const [late] = datedEntries([
      { at: "2026-12-01T23:30:00Z", title: "Late", href: "/feed/a", kind: "post", external: false },
    ]);

    expect(late?.date).toBe("2026-12-02");
    expect(entryDay(new Date(2026, 11, 2, 0, 30).toISOString())).toBe("2026-12-02");
  });

  it("keeps a day on its day in every zone", () => {
    process.env.TZ = "America/Los_Angeles";

    expect(entryDay("2025-04-12")).toBe("2025-04-12");
  });

  it("sorts by the visitor's day, newest first", () => {
    process.env.TZ = "Pacific/Kiritimati";
    const dated = datedEntries([
      { at: "2026-12-01", title: "Work", href: "/work/a", kind: "work", external: false },
      { at: "2026-11-30", title: "Older", href: "/work/b", kind: "work", external: false },
      { at: "2026-11-30T12:00:00Z", title: "Post", href: "/feed/c", kind: "post", external: false },
    ]);

    expect(dated.map((entry) => [entry.title, entry.date])).toEqual([
      ["Work", "2026-12-01"],
      ["Post", "2026-12-01"],
      ["Older", "2026-11-30"],
    ]);
  });
});
