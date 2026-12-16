import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie, trackOutboundClick } = vi.hoisted(() => ({
  playGenie: vi.fn(),
  trackOutboundClick: vi.fn(),
}));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

vi.mock("@httpjpg/analytics", () => ({ trackOutboundClick }));

import { DockProvider } from "@/components/providers/dock-provider";
import { X_READ_KEY } from "@/lib/x-read-mark";

import { XClientWidget } from "./x-client-widget";

const MINIMIZED_KEY = "httpjpg:x-client-minimized";

const PAYLOAD = {
  profile: {
    id: "1",
    username: "ganzaltersnack",
    name: "icon",
    avatar: "data:image/png;base64,AAAA",
    photo: "data:image/webp;base64,BBBB",
    followerCount: 1284,
  },
  posts: [
    {
      id: "3",
      text: "cyberattacke auf transfermarkt de??",
      url: "https://x.com/ganzaltersnack/status/3",
      createdAt: "2026-08-08T10:33:10.000Z",
      hasMedia: false,
      isSensitive: false,
      isQuote: false,
    },
    {
      id: "2",
      text: "kay one in der halbzeitpause #WM2026",
      url: "https://x.com/ganzaltersnack/status/2",
      createdAt: "2026-07-19T19:34:09.000Z",
      hasMedia: false,
      isSensitive: false,
      isQuote: true,
    },
    {
      id: "1",
      text: "schwarz rot goldene marinade",
      url: "https://x.com/ganzaltersnack/status/1",
      createdAt: "2026-04-30T08:35:33.000Z",
      hasMedia: true,
      isSensitive: false,
      isQuote: false,
    },
  ],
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

function renderClient() {
  return render(
    <DockProvider>
      <XClientWidget />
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
  stubViewport(true);
  window.sessionStorage.setItem(MINIMIZED_KEY, "0");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(PAYLOAD)),
  );
  playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

describe("XClientWidget", () => {
  it("shows the profile and the posts from /api/x", async () => {
    const { container } = renderClient();

    await waitFor(() =>
      expect(screen.getByText("cyberattacke auf transfermarkt de??")).toBeInTheDocument(),
    );
    expect(screen.getByRole("list", { name: "Posts by @ganzaltersnack" })).toBeInTheDocument();
    expect(container.querySelector("[data-tweet-timeline] img")).toHaveAttribute(
      "src",
      "data:image/webp;base64,BBBB",
    );
    expect(screen.getByText("1.3K followers")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Follow @ganzaltersnack on X" })).toHaveAttribute(
      "href",
      "https://x.com/ganzaltersnack",
    );
    expect(fetch).toHaveBeenCalledWith("/api/x", expect.anything());
  });

  it("links to no profile while /api/x has none to give", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ error: "x_unavailable" }, { status: 502 })),
    );
    renderClient();

    await waitFor(() => expect(screen.getByText("No posts to show.")).toBeInTheDocument());
    expect(screen.queryByRole("link", { name: /follow/i })).not.toBeInTheDocument();
    expect(document.querySelector('a[href="https://x.com/x"]')).toBeNull();
    expect(screen.queryByText("@x")).not.toBeInTheDocument();
  });

  it("starts in the dock as a chirping bird whose badge counts the unread posts", async () => {
    window.sessionStorage.clear();
    window.localStorage.setItem(X_READ_KEY, "2026-07-19T19:34:09.000Z");
    renderClient();

    const tile = await screen.findByRole("button", { name: "Open the tweets window again" });
    await waitFor(() => expect(tile.querySelector("[data-bird-badge]")).toHaveTextContent("1"));
    expect(tile.querySelector("[data-tweet-bird]")).toHaveAttribute("data-chirping");
  });

  it("marks the posts read once the window has been open a moment", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { container } = renderClient();

    await waitFor(() => expect(container.querySelectorAll("[data-unread]")).toHaveLength(3));
    await act(() => vi.advanceTimersByTimeAsync(2500));

    expect(window.localStorage.getItem(X_READ_KEY)).toBe("2026-08-08T10:33:10.000Z");
    expect(container.querySelectorAll("[data-unread]")).toHaveLength(0);
    expect(screen.getByText("3 posts")).toBeInTheDocument();
  });

  it("tracks a post and the profile as they open", async () => {
    renderClient();

    const post = await screen.findByRole("link", { name: /schwarz rot goldene marinade/ });
    fireEvent.click(post);
    expect(trackOutboundClick).toHaveBeenCalledWith({
      destination: "x",
      href: "https://x.com/ganzaltersnack/status/1",
      label: "schwarz rot goldene marinade",
    });

    fireEvent.click(screen.getByRole("link", { name: "Follow @ganzaltersnack on X" }));
    expect(trackOutboundClick).toHaveBeenCalledWith({
      destination: "x",
      href: "https://x.com/ganzaltersnack",
      label: "@ganzaltersnack",
    });
  });

  it("goes back into the dock with the red light", async () => {
    renderClient();

    fireEvent.click(screen.getByRole("button", { name: "Close the tweets window" }));

    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away below lg and asks for nothing", () => {
    stubViewport(false);
    renderClient();

    expect(document.querySelector("[data-x-client-window]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open the tweets window again" })).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
