import type { FeedPanelItem, GeniePlayback } from "@httpjpg/ui";
import { act, fireEvent, render as renderUi, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeAll, beforeEach, vi } from "vitest";

const { usePathname, playGenie } = vi.hoisted(() => ({
  usePathname: vi.fn(),
  playGenie: vi.fn(),
}));
vi.mock("next/navigation", () => ({ usePathname }));
vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";

import { FeedPanelWidget } from "./feed-panel-widget";

const ITEMS: FeedPanelItem[] = [{ id: "a", images: [{ id: "a1", src: "/a.jpg", alt: "Harbour" }] }];
const MINIMIZED_KEY = "httpjpg:feed-panel-minimized";
const ROLLED_UP_KEY = "httpjpg:feed-panel-rolled-up";

function stubViewport(isDesktop: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("min-width") ? isDesktop : false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
}

function render(ui: ReactElement) {
  const result = renderUi(<DockProvider>{ui}</DockProvider>);
  return {
    ...result,
    rerender: (next: ReactElement) => result.rerender(<DockProvider>{next}</DockProvider>),
  };
}

function playback(finished: Promise<void> = Promise.resolve()): GeniePlayback {
  return { finished, dispose: vi.fn() };
}

function dock(): HTMLElement | null {
  return screen.queryByRole("button", { name: "Open the feed window again" });
}

async function click(name: string) {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
}

function panel(): HTMLElement {
  return document.querySelector("[data-feed-panel]") as HTMLElement;
}

function drag(target: HTMLElement, from: [number, number], to: [number, number]) {
  fireEvent.pointerDown(target, { pointerId: 1, button: 0, clientX: from[0], clientY: from[1] });
  fireEvent.pointerMove(target, { pointerId: 1, buttons: 1, clientX: to[0], clientY: to[1] });
  fireEvent.pointerUp(target, { pointerId: 1, clientX: to[0], clientY: to[1] });
}

function clickGoesThrough(): boolean {
  return fireEvent.click(screen.getByRole("link", { name: "Open the feed" }), { detail: 1 });
}

beforeAll(() =>
  Promise.all([
    import("@/components/providers/dock-stage"),
    import("@/components/providers/dock-tiles"),
  ]),
);

beforeEach(() => {
  window.sessionStorage.setItem(MINIMIZED_KEY, "0");
  usePathname.mockReturnValue("/");
  stubViewport(true);
  playGenie.mockReset();
  playGenie.mockImplementation(() => playback());
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
});

describe("FeedPanelWidget", () => {
  it("shows the panel as a labelled aside linking to the feed", () => {
    render(<FeedPanelWidget items={ITEMS} />);

    expect(screen.getByRole("complementary", { name: "Latest from the feed" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the feed" })).toHaveAttribute("href", "/feed");
  });

  it("renders nothing without posts", () => {
    const { container } = render(<FeedPanelWidget items={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each(["/feed", "/feed/20261125-153012-a3f9"])("is hidden on %s", (pathname) => {
    usePathname.mockReturnValue(pathname);
    const { container } = render(<FeedPanelWidget items={ITEMS} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("stays on pages that merely start with the same letters", () => {
    usePathname.mockReturnValue("/feedback");
    render(<FeedPanelWidget items={ITEMS} />);

    expect(panel()).not.toBeNull();
  });

  it("moves with a drag and swallows the click that ends it", () => {
    render(<FeedPanelWidget items={ITEMS} />);

    drag(panel(), [50, 50], [120, 90]);

    expect(panel().style.left).not.toBe("");
    expect(panel().style.bottom).toBe("auto");
    expect(clickGoesThrough()).toBe(false);
    expect(clickGoesThrough()).toBe(true);
  });

  it("does not drag while it sits in the page flow on a phone", () => {
    stubViewport(false);
    render(<FeedPanelWidget items={ITEMS} />);

    drag(panel(), [50, 50], [120, 90]);

    expect(panel().style.left).toBe("");
    expect(clickGoesThrough()).toBe(true);
  });

  it("closes for the visit and comes back from its tab", () => {
    render(<FeedPanelWidget items={ITEMS} />);

    fireEvent.click(screen.getByRole("button", { name: "Close the feed window" }));

    expect(panel()).toBeNull();
    expect(window.sessionStorage.getItem("httpjpg:feed-panel-closed")).toBe("1");

    fireEvent.click(screen.getByRole("button", { name: "Open the feed window again" }));

    expect(panel()).not.toBeNull();
    expect(window.sessionStorage.getItem("httpjpg:feed-panel-closed")).toBeNull();
  });

  it("starts in the dock on a visit's first page", async () => {
    window.sessionStorage.clear();
    render(<FeedPanelWidget items={ITEMS} />);

    expect(panel()).toHaveAttribute("data-docked");
    expect(
      await screen.findByRole("button", { name: "Open the feed window again" }),
    ).not.toHaveAttribute("data-empty");
    expect(panel()).toHaveAttribute("data-minimized");
    expect(playGenie).not.toHaveBeenCalled();
  });

  it("starts open where it sits in the page flow on a phone", () => {
    window.sessionStorage.clear();
    stubViewport(false);
    render(<FeedPanelWidget items={ITEMS} />);

    expect(panel()).not.toHaveAttribute("data-minimized");
    expect(screen.getByRole("button", { name: "Roll up the feed window" })).toBeInTheDocument();
    expect(dock()).toBeNull();
  });

  it("stays closed on the next page of the visit", () => {
    window.sessionStorage.setItem("httpjpg:feed-panel-closed", "1");
    render(<FeedPanelWidget items={ITEMS} />);

    expect(panel()).toBeNull();
    expect(screen.getByRole("button", { name: "Open the feed window again" })).toBeInTheDocument();
  });

  it("pours the window into the dock with the yellow light", async () => {
    render(<FeedPanelWidget items={ITEMS} />);
    const frame = document.querySelector("[data-feed-panel-window]");

    fireEvent.click(screen.getByRole("button", { name: "Minimize the feed window" }));

    await waitFor(() => expect(dock()).toHaveFocus());
    expect(playGenie).toHaveBeenCalledWith(frame, expect.anything(), {
      direction: "minimize",
      bleed: undefined,
    });
    await waitFor(() => expect(dock()?.querySelector("img")).toHaveAttribute("src", "/a.jpg"));
    expect(panel()).toHaveAttribute("data-minimized");
    expect(panel()).toHaveAttribute("aria-hidden", "true");
    expect(panel()).toHaveAttribute("inert");
    expect(screen.queryByRole("link", { name: "Open the feed" })).toBeNull();
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull();
  });

  it("keeps the slot empty until the genie has landed", async () => {
    let land = () => {};
    const minimize = playback(
      new Promise<void>((resolve) => {
        land = resolve;
      }),
    );
    playGenie.mockReturnValue(minimize);
    render(<FeedPanelWidget items={ITEMS} />);

    fireEvent.click(screen.getByRole("button", { name: "Minimize the feed window" }));

    await waitFor(() => expect(dock()).toHaveAttribute("data-empty"));
    expect(panel()).toHaveAttribute("data-minimized");
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBe("0");
    expect(minimize.dispose).not.toHaveBeenCalled();

    await act(async () => land());

    expect(dock()).not.toHaveAttribute("data-empty");
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull();
    expect(minimize.dispose).toHaveBeenCalledTimes(1);
  });

  it("brings the window back from the dock to where it was dragged", async () => {
    render(<FeedPanelWidget items={ITEMS} />);
    drag(panel(), [50, 50], [120, 90]);
    const left = panel().style.left;

    fireEvent.click(screen.getByRole("button", { name: "Minimize the feed window" }));
    await waitFor(() => expect(dock()).toHaveFocus());
    await click("Open the feed window again");

    await waitFor(() => expect(dock()).toBeNull());
    expect(playGenie).toHaveBeenLastCalledWith(
      document.querySelector("[data-feed-panel-window]"),
      expect.anything(),
      { direction: "restore", bleed: undefined },
    );
    expect(panel()).not.toHaveAttribute("data-minimized");
    expect(panel()).not.toHaveAttribute("inert");
    expect(panel().style.left).toBe(left);
    expect(screen.getByRole("button", { name: "Minimize the feed window" })).toHaveFocus();
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBe("0");
  });

  it("stays in the dock on the next page of the visit", async () => {
    window.sessionStorage.setItem(MINIMIZED_KEY, "1");
    render(<FeedPanelWidget items={ITEMS} />);

    expect(
      await screen.findByRole("button", { name: "Open the feed window again" }),
    ).not.toHaveAttribute("data-empty");
    expect(panel()).toHaveAttribute("data-minimized");
    expect(playGenie).not.toHaveBeenCalled();
  });

  it("leaves the dock while the feed itself is open", async () => {
    window.sessionStorage.setItem(MINIMIZED_KEY, "1");
    usePathname.mockReturnValue("/feed");
    render(<FeedPanelWidget items={ITEMS} />);

    await act(async () => {});

    expect(dock()).toBeNull();
  });

  it("rolls up where it stands in the page flow, for the visit", () => {
    stubViewport(false);
    const { unmount } = render(<FeedPanelWidget items={ITEMS} />);

    fireEvent.click(screen.getByRole("button", { name: "Roll up the feed window" }));

    expect(document.querySelector("[data-feed-panel-window]")).toHaveAttribute("data-rolled-up");
    expect(dock()).toBeNull();
    expect(playGenie).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(ROLLED_UP_KEY)).toBe("1");

    unmount();
    render(<FeedPanelWidget items={ITEMS} />);

    expect(screen.getByRole("button", { name: "Unroll the feed window" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("opens a closed window unrolled", () => {
    stubViewport(false);
    render(<FeedPanelWidget items={ITEMS} />);

    fireEvent.click(screen.getByRole("button", { name: "Roll up the feed window" }));
    fireEvent.click(screen.getByRole("button", { name: "Close the feed window" }));
    fireEvent.click(screen.getByRole("button", { name: "Open the feed window again" }));

    expect(screen.getByRole("button", { name: "Roll up the feed window" })).toBeInTheDocument();
    expect(window.sessionStorage.getItem(ROLLED_UP_KEY)).toBeNull();
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBe("0");
  });

  it("grows with the green light", () => {
    render(<FeedPanelWidget items={ITEMS} />);

    fireEvent.click(screen.getByRole("button", { name: "Enlarge the feed window" }));
    expect(panel()).toHaveAttribute("data-zoomed");

    fireEvent.click(screen.getByRole("button", { name: "Shrink the feed window" }));
    expect(panel()).not.toHaveAttribute("data-zoomed");
  });
});
