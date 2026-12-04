import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { FeedAuthorProvider } from "@httpjpg/ui";

import { DockProvider } from "@/components/providers/dock-provider";

import { BuddyListWidget } from "./buddy-list-widget";

const MINIMIZED_KEY = "httpjpg:buddy-list-minimized";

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

function stubPresence(presence: object | null, status = 200) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => (presence ? Response.json(presence) : new Response(null, { status }))),
  );
}

function renderBuddies() {
  return render(
    <FeedAuthorProvider author={{ name: "Domenik", avatarSrc: "/me.png" }}>
      <DockProvider>
        <BuddyListWidget />
      </DockProvider>
    </FeedAuthorProvider>,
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
  playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

describe("BuddyListWidget", () => {
  it("lists the author with the game they play", async () => {
    stubPresence({
      status: "online",
      username: "dmnktoe",
      avatar: "https://cdn.discordapp.com/avatars/1/a.png",
      activityDetails: { type: "game", name: "Elden Ring", icon: null, playtime: "12m" },
    });
    renderBuddies();

    await waitFor(() => expect(screen.getByText("Playing Elden Ring")).toBeInTheDocument());
    expect(screen.getByText("Domenik")).toBeInTheDocument();
    expect(screen.getByText("· 12m")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/discord", expect.anything());
  });

  it("shows the custom status and says offline without presence", async () => {
    stubPresence({ status: "idle", activityDetails: { type: "custom", text: "brb", emoji: "☕" } });
    renderBuddies();
    await waitFor(() => expect(screen.getByText("☕ brb")).toBeInTheDocument());
    expect(document.querySelector("[data-buddy-gem]")?.textContent).toBe("Away");

    cleanup();
    stubPresence(null, 501);
    renderBuddies();
    await waitFor(() =>
      expect(document.querySelector("[data-buddy-gem]")?.textContent).toBe("Offline"),
    );
  });

  it("starts in the dock with its status on the tile", async () => {
    window.sessionStorage.clear();
    stubPresence({ status: "online" });
    renderBuddies();

    const tile = await screen.findByRole("button", { name: "Open the messenger again" });
    await waitFor(() =>
      expect(tile.querySelector("[data-buddy-miniature]")).toHaveAttribute("data-status", "online"),
    );
    expect(tile.querySelector("[data-buddy-lamp]")).not.toBeNull();
  });

  it("goes back into the dock with the red button", async () => {
    stubPresence({ status: "online" });
    renderBuddies();

    fireEvent.click(screen.getByRole("button", { name: "Close the messenger" }));

    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("stays away below lg and asks for nothing", () => {
    stubViewport(false);
    stubPresence({ status: "online" });
    renderBuddies();

    expect(document.querySelector("[data-buddy-window]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open the messenger again" })).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
