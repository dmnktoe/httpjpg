import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const useNowPlaying = vi.fn();
const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

vi.mock("@httpjpg/analytics", () => ({
  trackNowPlayingClick: vi.fn(),
}));

vi.mock("@httpjpg/spotify", () => ({
  useNowPlaying: (...args: unknown[]) => useNowPlaying(...args),
}));

interface MockNowPlayingProps {
  title?: string;
  artist?: string;
  onMinimize?: () => void;
}

vi.mock("@httpjpg/now-playing", () => ({
  IDLE_GLOW: "var(--np-idle-glow)",
  NowPlaying: ({ title, artist, onMinimize }: MockNowPlayingProps) => (
    <div data-now-playing="">
      <span>{title}</span>
      <span>{artist}</span>
      {onMinimize && (
        <button
          type="button"
          data-now-playing-minimize=""
          onClick={(event) => {
            event.stopPropagation();
            onMinimize();
          }}
        >
          Minimize now playing
        </button>
      )}
    </div>
  ),
  NowPlayingMiniature: ({ artwork, isPlaying }: { artwork?: string; isPlaying?: boolean }) => (
    <span data-testid="record" data-artwork={artwork} data-playing={isPlaying || undefined} />
  ),
}));

import { DockProvider } from "@/components/providers/dock-provider";

import { NowPlayingWidget } from "./now-playing-widget";

const MINIMIZED_KEY = "httpjpg:now-playing-minimized";
const PLAYING = {
  data: { title: "Song", artist: "Artist", artwork: "x.jpg", isPlaying: true },
  isLoading: false,
  errorCode: null,
};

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

function renderDocked() {
  return render(
    <DockProvider>
      <NowPlayingWidget />
    </DockProvider>,
  );
}

beforeAll(() =>
  Promise.all([
    import("@/components/providers/dock-stage"),
    import("@/components/providers/dock-tiles"),
  ]),
);

describe("NowPlayingWidget", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.setItem(MINIMIZED_KEY, "0");
    playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.sessionStorage.clear();
  });

  it("renders the premium-missing danger state on a 403", async () => {
    useNowPlaying.mockReturnValue({ data: null, isLoading: false, errorCode: "premium_missing" });

    render(<NowPlayingWidget />);

    expect(await screen.findByText(/premium missing/)).toBeInTheDocument();
  });

  it("renders a generic error state for other failures", async () => {
    useNowPlaying.mockReturnValue({ data: null, isLoading: false, errorCode: "internal_error" });

    render(<NowPlayingWidget />);

    expect(await screen.findByText(/error 500/)).toBeInTheDocument();
  });

  it("renders the current track when playing", async () => {
    useNowPlaying.mockReturnValue({
      data: { title: "Song", artist: "Artist", artwork: "x", isPlaying: true },
      isLoading: false,
      errorCode: null,
    });

    render(<NowPlayingWidget />);

    expect(await screen.findByText("Song")).toBeInTheDocument();
    expect(screen.getByText("Artist")).toBeInTheDocument();
  });

  it("tracks a click on the playing track", async () => {
    const { trackNowPlayingClick } = await import("@httpjpg/analytics");
    useNowPlaying.mockReturnValue({
      data: { ...PLAYING.data, trackUrl: "https://open.spotify.test/track" },
      isLoading: false,
      errorCode: null,
    });
    render(<NowPlayingWidget />);

    fireEvent.click(await screen.findByText("Song"));

    expect(trackNowPlayingClick).toHaveBeenCalledWith({
      title: "Song",
      artist: "Artist",
      href: "https://open.spotify.test/track",
    });
  });

  it("renders the idle copy while loading and after a click", async () => {
    const { trackNowPlayingClick } = await import("@httpjpg/analytics");
    useNowPlaying.mockReturnValue({ data: null, isLoading: true, errorCode: null });
    const { rerender } = render(<NowPlayingWidget />);
    expect(await screen.findByText("Loading...")).toBeInTheDocument();

    useNowPlaying.mockReturnValue({ data: null, isLoading: false, errorCode: null });
    rerender(<NowPlayingWidget />);
    expect(await screen.findByText(/#welovemusic/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/#welovemusic/));
    expect(trackNowPlayingClick).toHaveBeenCalled();
  });

  it("offers no minimize where it does not float", async () => {
    stubViewport(false);
    useNowPlaying.mockReturnValue(PLAYING);
    renderDocked();

    expect(await screen.findByText("Song")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Minimize now playing" })).toBeNull();
  });

  it("pours itself into the dock as its record and comes back where it was", async () => {
    const { trackNowPlayingClick } = await import("@httpjpg/analytics");
    stubViewport(true);
    useNowPlaying.mockReturnValue(PLAYING);
    renderDocked();

    fireEvent.click(await screen.findByRole("button", { name: "Minimize now playing" }));

    const dock = await screen.findByRole("button", { name: "Open now playing again" });
    await waitFor(() => expect(dock).toHaveFocus());
    expect(trackNowPlayingClick).not.toHaveBeenCalled();
    expect(playGenie).toHaveBeenCalledWith(
      document.querySelector("[data-now-playing]"),
      expect.anything(),
      { direction: "minimize", bleed: 16 },
    );
    expect(document.querySelector("[data-minimized]")).toHaveAttribute("inert");
    expect(dock.querySelector("[data-dock-label]")).toHaveTextContent("Song");
    await waitFor(() =>
      expect(screen.getAllByTestId("record")[0]).toHaveAttribute("data-artwork", "x.jpg"),
    );
    expect(screen.getAllByTestId("record")[0]).toHaveAttribute("data-playing");
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull();

    fireEvent.click(dock);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Minimize now playing" })).toHaveFocus(),
    );
    expect(document.querySelector("[data-minimized]")).toBeNull();
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBe("0");
  });

  it("starts in the dock on a visit's first page", async () => {
    window.sessionStorage.clear();
    stubViewport(true);
    useNowPlaying.mockReturnValue(PLAYING);
    renderDocked();

    expect(
      await screen.findByRole("button", { name: "Open now playing again" }),
    ).not.toHaveAttribute("data-empty");
    expect(document.querySelector("[data-minimized]")).toHaveAttribute("inert");
    expect(playGenie).not.toHaveBeenCalled();
  });

  it("shows an error's face in the dock, standing still", async () => {
    stubViewport(true);
    window.sessionStorage.setItem(MINIMIZED_KEY, "1");
    useNowPlaying.mockReturnValue({ data: null, isLoading: false, errorCode: "internal_error" });
    renderDocked();

    const dock = await screen.findByRole("button", { name: "Open now playing again" });

    expect(dock.querySelector("[data-dock-label]")).toHaveTextContent("now playing");
    await waitFor(() =>
      expect(screen.getAllByTestId("record")[0]?.getAttribute("data-artwork")).toMatch(/^data:/),
    );
    expect(screen.getAllByTestId("record")[0]).not.toHaveAttribute("data-playing");
  });
});
