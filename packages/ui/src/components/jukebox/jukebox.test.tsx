import { fireEvent, render, screen, within } from "@testing-library/react";

import { Jukebox, type JukeboxChart, type JukeboxProps } from "./jukebox";

const EMPTY: JukeboxChart = { artists: [], releases: [], recordings: [], activity: [] };

const WEEK: JukeboxChart = {
  artists: [
    { name: "Massive Attack", count: 40, href: "https://musicbrainz.org/artist/1" },
    { name: "Burial", count: 1 },
  ],
  releases: [
    {
      name: "Mezzanine",
      artist: "Massive Attack",
      count: 20,
      href: "https://musicbrainz.org/release/1",
    },
  ],
  recordings: [{ name: "Teardrop", artist: "Massive Attack", count: 9 }],
  activity: [
    { label: "Monday", count: 5 },
    { label: "Tuesday", count: 20 },
    { label: "Wednesday", count: 0 },
  ],
  cover: "data:image/webp;base64,AAAA",
};

const CHARTS = { week: WEEK, month: { ...EMPTY, artists: WEEK.artists }, allTime: EMPTY };

function renderJukebox(props: Partial<JukeboxProps> = {}) {
  const onRangeChange = vi.fn();
  const onKindChange = vi.fn();
  const view = render(
    <Jukebox
      charts={CHARTS}
      range="week"
      kind="artists"
      onRangeChange={onRangeChange}
      onKindChange={onKindChange}
      profileHref="https://listenbrainz.org/user/user/"
      {...props}
    />,
  );
  return { ...view, onRangeChange, onKindChange };
}

describe("Jukebox", () => {
  it("names the number one and stands the chart on title strips", () => {
    const { container } = renderJukebox();

    const marquee = container.querySelector<HTMLElement>("[data-jukebox-marquee]");
    expect(marquee).toHaveTextContent("No. 1Massive Attack40 plays");

    const strips = screen.getByRole("list", { name: "Top artists of the week" });
    const first = within(strips).getByRole("link", {
      name: "Massive Attack, 40 plays, on MusicBrainz",
    });
    expect(first).toHaveAttribute("href", "https://musicbrainz.org/artist/1");
    expect(first).toHaveAttribute("target", "_blank");
    expect(first).toHaveAttribute("rel", "noopener noreferrer");
    expect(within(strips).getByText("1 play")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-jukebox-strip]")).toHaveLength(2);
    expect(container.querySelectorAll("[data-jukebox-blank]")).toHaveLength(6);
    expect(container.querySelector("[data-jukebox-code]")).toHaveTextContent("A1");
  });

  it("names the artist of an album on the red band and counts beside it", () => {
    const { container } = renderJukebox({ kind: "releases" });

    expect(container.querySelector("[data-jukebox-marquee]")).toHaveTextContent(
      "No. 1MezzanineMassive Attack · 20 plays",
    );
    const strip = screen.getByRole("link", {
      name: "Mezzanine by Massive Attack, 20 plays, on MusicBrainz",
    });
    expect(strip.querySelector("[data-jukebox-band]")).toHaveTextContent("Massive Attack");
    expect(strip).toHaveTextContent("×20");
    expect(screen.getByRole("list", { name: "Top albums of the week" })).toBeInTheDocument();
  });

  it("leaves an entry without a page as plain text", () => {
    const { container } = renderJukebox({ kind: "recordings" });

    expect(screen.queryByRole("link", { name: /Teardrop/ })).toBeNull();
    expect(container.querySelector("[data-jukebox-strip]")).toHaveTextContent(
      "1TeardropMassive Attack×9",
    );
    expect(container.querySelector("[data-jukebox-code]")).toHaveTextContent("A3");
  });

  it("turns the number one album as the label of the record", () => {
    const { container, rerender } = renderJukebox();

    expect(container.querySelector("[data-jukebox-record] img")).toHaveAttribute(
      "src",
      "data:image/webp;base64,AAAA",
    );

    rerender(
      <Jukebox
        charts={CHARTS}
        range="month"
        kind="artists"
        onRangeChange={() => {}}
        onKindChange={() => {}}
      />,
    );
    expect(container.querySelector("[data-jukebox-record] img")).toBeNull();
    expect(screen.getByRole("list", { name: "Top artists of the month" })).toBeInTheDocument();
    expect(container.querySelector("[data-jukebox-code]")).toHaveTextContent("B1");
  });

  it("presses the keys of the range and the chart in view", () => {
    const { onRangeChange, onKindChange } = renderJukebox();

    const range = screen.getByRole("group", { name: "Range" });
    expect(within(range).getByRole("button", { name: "week" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(range).getByRole("button", { name: "month" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    fireEvent.click(within(range).getByRole("button", { name: "month" }));
    expect(onRangeChange).toHaveBeenCalledWith("month");

    const chart = screen.getByRole("group", { name: "Chart" });
    expect(within(chart).getByRole("button", { name: "artists" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(within(chart).getByRole("button", { name: "tracks" }));
    expect(onKindChange).toHaveBeenCalledWith("recordings");
  });

  it("locks the key of a range without plays", () => {
    const { onRangeChange } = renderJukebox();

    const allTime = screen.getByRole("button", { name: "all time" });
    expect(allTime).toBeDisabled();
    fireEvent.click(allTime);
    expect(onRangeChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "month" })).toBeEnabled();
  });

  it("glows the grille by the listens of each day", () => {
    const { container } = renderJukebox();

    expect(
      screen.getByRole("figure", { name: "Listening activity, most on Tuesday: 20" }),
    ).toBeInTheDocument();
    const bars = [...container.querySelectorAll<HTMLElement>("[data-jukebox-bar]")];
    expect(bars.map((bar) => bar.style.getPropertyValue("--level"))).toEqual(["0.25", "1", "0"]);
    expect(bars[0]).toHaveAttribute("title", "Monday: 5");
  });

  it("keeps a dark grille without a listen", () => {
    const { container } = renderJukebox({
      charts: { ...CHARTS, week: { ...WEEK, activity: [{ label: "Monday", count: 0 }] } },
    });

    expect(screen.getByRole("figure", { name: "Listening activity" })).toBeInTheDocument();
    expect(
      container.querySelector<HTMLElement>("[data-jukebox-bar]")?.style.getPropertyValue("--level"),
    ).toBe("0");
  });

  it("says when nothing was counted and while it loads", () => {
    const { container, rerender } = renderJukebox({ range: "allTime" });

    expect(screen.getByText("No plays counted yet.")).toBeInTheDocument();
    expect(container.querySelector("[data-jukebox-marquee]")).not.toHaveTextContent("No. 1");
    expect(container.querySelectorAll("[data-jukebox-blank]")).toHaveLength(8);

    rerender(
      <Jukebox
        charts={null}
        range="week"
        kind="artists"
        onRangeChange={() => {}}
        onKindChange={() => {}}
        loading
      />,
    );
    expect(screen.getByText("Warming up the tubes…")).toBeInTheDocument();
    expect(container.querySelector("[data-jukebox]")).toHaveAttribute("data-loading", "true");
    expect(screen.getByRole("button", { name: "week" })).toBeDisabled();
  });

  it("leads to the profile from its brass plate", () => {
    const { rerender } = renderJukebox();

    const plate = screen.getByRole("link", { name: "The charts on ListenBrainz" });
    expect(plate).toHaveAttribute("href", "https://listenbrainz.org/user/user/");
    expect(plate).toHaveAttribute("target", "_blank");

    rerender(
      <Jukebox
        charts={CHARTS}
        range="week"
        kind="artists"
        onRangeChange={() => {}}
        onKindChange={() => {}}
      />,
    );
    expect(screen.queryByRole("link", { name: "The charts on ListenBrainz" })).toBeNull();
    expect(screen.getByText("charts by ListenBrainz")).toBeInTheDocument();
  });
});
