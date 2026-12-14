import type { GeniePlayback } from "@httpjpg/ui";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, beforeAll, beforeEach, vi } from "vitest";

import { createVisitFlag, useVisitFlag, type VisitFlag } from "@/lib/visit-flag";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));
vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import {
  type DockLinkEntry,
  DockProvider,
  useDockItem,
  useDockLink,
  useDockOpener,
} from "./dock-provider";

interface WidgetProps {
  id: string;
  flag: VisitFlag;
  enabled?: boolean;
  bleed?: number;
}

function Widget({ id, flag, enabled = true, bleed }: WidgetProps) {
  const minimized = useVisitFlag(flag);
  const ref = useRef<HTMLDivElement>(null);
  const dock = useDockItem({
    id,
    label: id,
    tile: <span>{`${id} tile`}</span>,
    minimized,
    enabled,
    bleed,
    getWindow: () => ref.current,
    getFocusTarget: () => ref.current?.querySelector("button"),
    setMinimized: flag.write,
  });
  return (
    <div ref={ref} data-testid={id} data-hidden={dock.hidden || undefined}>
      <button type="button" disabled={!dock.minimize} onClick={dock.minimize}>
        {`Minimize ${id}`}
      </button>
    </div>
  );
}

function Opener({ id }: { id: string }) {
  const open = useDockOpener(id);
  return (
    <button type="button" disabled={!open} onClick={open}>
      {`Show ${id}`}
    </button>
  );
}

function Link({ link }: { link: DockLinkEntry | null }) {
  useDockLink(link);
  return null;
}

const PREVIEW: DockLinkEntry = {
  id: "preview",
  label: "preview ↗",
  openLabel: "Open the live site",
  href: "https://example.com/",
  tile: <span>webloc</span>,
  enabled: true,
};

let keys = 0;

function flag(): VisitFlag {
  keys += 1;
  return createVisitFlag(`test:dock:${keys}`);
}

function playback(finished: Promise<void> = Promise.resolve()): GeniePlayback {
  return { finished, dispose: vi.fn() };
}

function dockButton(id: string): HTMLElement | null {
  return screen.queryByRole("button", { name: `Open ${id} again` });
}

beforeAll(() => import("./dock-stage"));

beforeEach(() => {
  playGenie.mockReset();
  playGenie.mockImplementation(() => playback());
});

afterEach(() => {
  window.sessionStorage.clear();
});

describe("DockProvider", () => {
  it("leaves a widget without a dock as it is", () => {
    render(<Widget id="feed" flag={flag()} />);

    expect(screen.getByRole("button", { name: "Minimize feed" })).toBeDisabled();
    expect(screen.getByTestId("feed")).not.toHaveAttribute("data-hidden");
  });

  it("loads the dock with the first minimize and pours the window into it", async () => {
    const feed = flag();
    render(
      <DockProvider>
        <Widget id="feed" flag={feed} bleed={12} />
      </DockProvider>,
    );

    expect(dockButton("feed")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Minimize feed" }));

    await waitFor(() => expect(dockButton("feed")).toHaveFocus());
    expect(playGenie).toHaveBeenCalledWith(screen.getByTestId("feed"), expect.anything(), {
      direction: "minimize",
      bleed: 12,
    });
    expect(screen.getByTestId("feed")).toHaveAttribute("data-hidden");
    expect(dockButton("feed")).toHaveTextContent("feed tile");
    expect(feed.read()).toBe(true);
  });

  it("keeps the slot empty and the window hidden until the genie lands", async () => {
    const feed = flag();
    let land = () => {};
    const minimize = playback(
      new Promise<void>((resolve) => {
        land = resolve;
      }),
    );
    playGenie.mockReturnValue(minimize);
    render(
      <DockProvider>
        <Widget id="feed" flag={feed} />
      </DockProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Minimize feed" }));

    await waitFor(() => expect(dockButton("feed")).toHaveAttribute("data-empty"));
    const slot = dockButton("feed");
    expect(screen.getByTestId("feed")).toHaveAttribute("data-hidden");
    expect(feed.read()).toBe(false);

    await act(async () => land());

    expect(dockButton("feed")).toBe(slot);
    expect(dockButton("feed")).not.toHaveAttribute("data-empty");
    expect(feed.read()).toBe(true);
    expect(minimize.dispose).toHaveBeenCalledTimes(1);
  });

  it("brings the window back with the genie played backwards", async () => {
    const feed = flag();
    feed.write(true);
    render(
      <DockProvider>
        <Widget id="feed" flag={feed} />
      </DockProvider>,
    );

    fireEvent.click(await screen.findByRole("button", { name: "Open feed again" }));

    await waitFor(() => expect(dockButton("feed")).toBeNull());
    expect(playGenie).toHaveBeenCalledExactlyOnceWith(
      screen.getByTestId("feed"),
      expect.anything(),
      { direction: "restore", bleed: undefined },
    );
    expect(screen.getByTestId("feed")).not.toHaveAttribute("data-hidden");
    expect(screen.getByRole("button", { name: "Minimize feed" })).toHaveFocus();
    expect(feed.read()).toBe(false);
  });

  it("plays one genie at a time", async () => {
    const feed = flag();
    const music = flag();
    let land = () => {};
    playGenie.mockReturnValueOnce(
      playback(
        new Promise<void>((resolve) => {
          land = resolve;
        }),
      ),
    );
    render(
      <DockProvider>
        <Widget id="feed" flag={feed} />
        <Widget id="music" flag={music} />
      </DockProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Minimize feed" }));
    await waitFor(() => expect(dockButton("feed")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Minimize music" }));
    fireEvent.click(screen.getByRole("button", { name: "Open feed again" }));
    await act(async () => land());

    expect(playGenie).toHaveBeenCalledTimes(1);
    expect(music.read()).toBe(false);
  });

  describe("opening from elsewhere", () => {
    function opener(id: string): HTMLElement {
      return screen.getByRole("button", { name: `Show ${id}` });
    }

    it("offers nothing without a dock", () => {
      render(<Opener id="feed" />);

      expect(opener("feed")).toBeDisabled();
    });

    it("pours a docked window out, and offers nothing while it is open or unknown", async () => {
      const feed = flag();
      feed.write(true);
      render(
        <DockProvider>
          <Widget id="feed" flag={feed} />
          <Opener id="feed" />
          <Opener id="music" />
        </DockProvider>,
      );

      await waitFor(() => expect(opener("feed")).toBeEnabled());
      expect(opener("music")).toBeDisabled();

      fireEvent.click(opener("feed"));

      await waitFor(() => expect(feed.read()).toBe(false));
      expect(playGenie).toHaveBeenCalledWith(
        screen.getByTestId("feed"),
        expect.anything(),
        expect.objectContaining({ direction: "restore" }),
      );
      expect(dockButton("feed")).toBeNull();
      expect(opener("feed")).toBeDisabled();
    });

    it("offers nothing for a window that does not dock here", async () => {
      const feed = flag();
      feed.write(true);
      render(
        <DockProvider>
          <Widget id="feed" flag={feed} enabled={false} />
          <Opener id="feed" />
        </DockProvider>,
      );

      await act(async () => {});
      expect(opener("feed")).toBeDisabled();
    });
  });

  describe("minimize all", () => {
    function minimizeAll(): HTMLElement | null {
      return screen.queryByRole("button", { name: "Minimize all windows" });
    }

    it("offers itself in the dock once two windows are open", async () => {
      const feed = flag();
      const music = flag();
      music.write(true);
      render(
        <DockProvider>
          <Widget id="feed" flag={feed} />
          <Widget id="music" flag={music} />
        </DockProvider>,
      );

      await screen.findByRole("button", { name: "Open music again" });
      expect(minimizeAll()).toBeNull();

      fireEvent.click(screen.getByRole("button", { name: "Open music again" }));

      await waitFor(() => expect(minimizeAll()).toBeInTheDocument());
      expect(minimizeAll()).toHaveAttribute("data-dock-action");
    });

    it("brings up the dock for open windows alone", async () => {
      render(
        <DockProvider>
          <Widget id="feed" flag={flag()} />
          <Widget id="music" flag={flag()} />
        </DockProvider>,
      );

      await waitFor(() => expect(minimizeAll()).toBeInTheDocument());
      expect(dockButton("feed")).toBeNull();
    });

    it("fades every open window into the dock at once and then leaves", async () => {
      const feed = flag();
      const music = flag();
      const calendar = flag();
      calendar.write(true);
      const landings: (() => void)[] = [];
      playGenie.mockImplementation(() =>
        playback(
          new Promise<void>((resolve) => {
            landings.push(resolve);
          }),
        ),
      );
      render(
        <DockProvider>
          <Widget id="feed" flag={feed} bleed={12} />
          <Widget id="music" flag={music} />
          <Widget id="calendar" flag={calendar} />
          <Widget id="page" flag={flag()} enabled={false} />
        </DockProvider>,
      );

      fireEvent.click(await screen.findByRole("button", { name: "Minimize all windows" }));

      await waitFor(() => expect(playGenie).toHaveBeenCalledTimes(2));
      expect(playGenie).toHaveBeenCalledWith(screen.getByTestId("feed"), expect.anything(), {
        direction: "minimize",
        bleed: 12,
        fade: true,
      });
      expect(playGenie).toHaveBeenCalledWith(screen.getByTestId("music"), expect.anything(), {
        direction: "minimize",
        bleed: undefined,
        fade: true,
      });
      expect(dockButton("feed")).not.toHaveAttribute("data-empty");
      expect(dockButton("music")).not.toHaveAttribute("data-empty");
      expect(screen.getByTestId("feed")).toHaveAttribute("data-hidden");
      expect(screen.getByTestId("music")).toHaveAttribute("data-hidden");
      expect(screen.getByTestId("page")).not.toHaveAttribute("data-hidden");

      await act(async () => landings[0]?.());

      expect(feed.read()).toBe(true);
      expect(music.read()).toBe(false);
      expect(screen.getByTestId("music")).toHaveAttribute("data-hidden");
      expect(dockButton("feed")).not.toHaveFocus();

      await act(async () => landings[1]?.());

      expect(music.read()).toBe(true);
      expect(dockButton("music")).toHaveFocus();
      await waitFor(() => expect(minimizeAll()).toBeNull());
      const order = Array.from(
        document.querySelectorAll("[data-dock-item]:not([data-dock-action])"),
      ).map((item) => (item as HTMLElement).dataset.dockItem);
      expect(order).toEqual(["calendar", "feed", "music"]);
    });

    it("lines the windows up in the dock as they stood on the screen, left to right", async () => {
      const centres: Record<string, number> = { feed: 900, music: 200 };
      function Placed({ id }: { id: string }) {
        const [own] = useState(flag);
        const minimized = useVisitFlag(own);
        useDockItem({
          id,
          label: id,
          tile: null,
          minimized,
          enabled: true,
          getWindow: () =>
            ({
              getBoundingClientRect: () => DOMRect.fromRect({ x: centres[id], width: 100 }),
            }) as HTMLElement,
          setMinimized: own.write,
        });
        return null;
      }
      playGenie.mockImplementation(() => playback(new Promise<void>(() => {})));
      render(
        <DockProvider>
          <Placed id="feed" />
          <Placed id="music" />
        </DockProvider>,
      );

      fireEvent.click(await screen.findByRole("button", { name: "Minimize all windows" }));

      await waitFor(() => expect(dockButton("feed")).toBeInTheDocument());
      const order = Array.from(
        document.querySelectorAll("[data-dock-item]:not([data-dock-action])"),
      ).map((item) => (item as HTMLElement).dataset.dockItem);
      expect(order).toEqual(["music", "feed"]);
    });

    it("waits while a window is still on its way", async () => {
      const feed = flag();
      const music = flag();
      const calendar = flag();
      let land = () => {};
      playGenie.mockReturnValueOnce(
        playback(
          new Promise<void>((resolve) => {
            land = resolve;
          }),
        ),
      );
      render(
        <DockProvider>
          <Widget id="feed" flag={feed} />
          <Widget id="music" flag={music} />
          <Widget id="calendar" flag={calendar} />
        </DockProvider>,
      );

      const all = await screen.findByRole("button", { name: "Minimize all windows" });
      fireEvent.click(screen.getByRole("button", { name: "Minimize feed" }));
      await waitFor(() => expect(dockButton("feed")).toBeInTheDocument());
      fireEvent.click(all);
      await act(async () => land());

      expect(playGenie).toHaveBeenCalledTimes(1);
      expect(music.read()).toBe(false);
      expect(calendar.read()).toBe(false);
    });
  });

  it("lines items up in the order they were minimized", async () => {
    const feed = flag();
    const music = flag();
    render(
      <DockProvider>
        <Widget id="feed" flag={feed} />
        <Widget id="music" flag={music} />
      </DockProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Minimize music" }));
    await waitFor(() => expect(music.read()).toBe(true));
    fireEvent.click(screen.getByRole("button", { name: "Minimize feed" }));
    await waitFor(() => expect(feed.read()).toBe(true));

    const order = Array.from(
      document.querySelectorAll("[data-dock-item]:not([data-dock-action])"),
    ).map((item) => (item as HTMLElement).dataset.dockItem);
    expect(order).toEqual(["music", "feed"]);
  });

  it("puts what was minimized on an earlier page straight back into the dock", async () => {
    const feed = flag();
    feed.write(true);
    render(
      <DockProvider>
        <Widget id="feed" flag={feed} />
      </DockProvider>,
    );

    expect(await screen.findByRole("button", { name: "Open feed again" })).toBeInTheDocument();
    expect(screen.getByTestId("feed")).toHaveAttribute("data-hidden");
    expect(playGenie).not.toHaveBeenCalled();
  });

  it("keeps a widget out of the dock while it sits in the page flow", async () => {
    const feed = flag();
    feed.write(true);
    render(
      <DockProvider>
        <Widget id="feed" flag={feed} enabled={false} />
      </DockProvider>,
    );

    await act(async () => {});

    expect(dockButton("feed")).toBeNull();
    expect(screen.getByTestId("feed")).not.toHaveAttribute("data-hidden");
  });

  it("settles without a genie when the window is gone", async () => {
    const feed = flag();
    function Gone() {
      const minimized = useVisitFlag(feed);
      const dock = useDockItem({
        id: "gone",
        label: "gone",
        tile: null,
        minimized,
        enabled: true,
        getWindow: () => null,
        setMinimized: feed.write,
      });
      return (
        <button type="button" onClick={dock.minimize}>
          Minimize gone
        </button>
      );
    }
    render(
      <DockProvider>
        <Gone />
      </DockProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Minimize gone" }));

    await waitFor(() => expect(feed.read()).toBe(true));
    expect(playGenie).not.toHaveBeenCalled();
  });

  it("brings up the dock for a link alone and lets it go again", async () => {
    const { rerender } = render(
      <DockProvider>
        <Link link={PREVIEW} />
      </DockProvider>,
    );

    expect(await screen.findByRole("link", { name: "Open the live site" })).toHaveAttribute(
      "href",
      "https://example.com/",
    );

    rerender(
      <DockProvider>
        <Link link={{ ...PREVIEW, enabled: false }} />
      </DockProvider>,
    );
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Open the live site" })).toBeNull(),
    );

    rerender(
      <DockProvider>
        <Link link={null} />
      </DockProvider>,
    );
    expect(screen.queryByRole("link", { name: "Open the live site" })).toBeNull();
  });

  it("forgets a widget that unmounts", async () => {
    const feed = flag();
    feed.write(true);
    const { rerender } = render(
      <DockProvider>
        <Widget id="feed" flag={feed} />
      </DockProvider>,
    );
    await screen.findByRole("button", { name: "Open feed again" });

    rerender(<DockProvider>{null}</DockProvider>);

    expect(dockButton("feed")).toBeNull();
  });
});
