import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie, push } = vi.hoisted(() => ({ playGenie: vi.fn(), push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";
import type { CalendarEntry } from "@/lib/calendar/month";

import { CalendarWidget } from "./calendar-widget";

const MINIMIZED_KEY = "httpjpg:calendar-minimized";

const ENTRIES: CalendarEntry[] = [
  { date: "2026-12-02", title: "Sunday dump", href: "/feed/dump", kind: "post", external: false },
  {
    date: "2026-11-20",
    title: "Healform",
    href: "https://healform.de",
    kind: "work",
    external: true,
  },
];

function stubViewport(floating: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("min-width") ? floating : false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
}

function renderCalendar(entries = ENTRIES) {
  return render(
    <DockProvider>
      <CalendarWidget entries={entries} />
    </DockProvider>,
  );
}

beforeAll(() =>
  Promise.all([
    import("@/components/providers/dock-stage"),
    import("@/components/providers/dock-tiles"),
  ]),
);

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 2, 12, 0));
  stubViewport(true);
  window.sessionStorage.setItem(MINIMIZED_KEY, "0");
  playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

describe("CalendarWidget", () => {
  it("starts in the dock as a page with today's date", async () => {
    window.sessionStorage.clear();
    renderCalendar();

    const tile = await screen.findByRole("button", { name: "Open the calendar again" });
    await waitFor(() =>
      expect(tile.querySelector("[data-calendar-day-number]")?.textContent).toBe("2"),
    );
    expect(tile.textContent).toContain("DEC");
  });

  it("opens on today and lists what happened that day", () => {
    renderCalendar();

    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    expect(screen.getByText("Wednesday, December 2, 2026")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Sunday dump/ }));
    expect(push).toHaveBeenCalledWith("/feed/dump");
  });

  it("jumps to the latest day with something on it and steps back a month", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderCalendar([ENTRIES[1] as CalendarEntry]);

    expect(screen.getByText(/Nothing on this day\./)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Latest: Friday, November 20, 2026/ }));

    expect(screen.getByRole("heading", { name: "November 2026" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Healform/ }));
    expect(open).toHaveBeenCalledWith("https://healform.de", "_blank", "noopener,noreferrer");

    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("heading", { name: "October 2026" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    open.mockRestore();
  });

  it("goes back into the dock with the red light", async () => {
    renderCalendar();

    fireEvent.click(screen.getByRole("button", { name: "Close the calendar window" }));

    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away below lg", () => {
    stubViewport(false);
    renderCalendar();

    expect(document.querySelector("[data-calendar]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open the calendar again" })).toBeNull();
  });
});
