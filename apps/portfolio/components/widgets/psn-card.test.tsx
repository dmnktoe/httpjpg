import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie } = vi.hoisted(() => ({ playGenie: vi.fn() }));

vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));

import { DockProvider } from "@/components/providers/dock-provider";

import { PSNCard } from "./psn-card";

const MINIMIZED_KEY = "httpjpg:psn-card-minimized";
const CARD_URL = "https://card.psnprofiles.com/1/player1.png";
const TROPHY_ICON = "https://image.test/trophy.png";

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

function card(): HTMLElement {
  return document.querySelector("[data-psn-card]") as HTMLElement;
}

function renderDocked(username = "player1") {
  return render(
    <DockProvider>
      <PSNCard username={username} />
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
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ trophies: [{ type: "gold", image: TROPHY_ICON }], avatar: null }),
    ),
  );
  window.sessionStorage.setItem(MINIMIZED_KEY, "0");
  playGenie.mockImplementation(() => ({ finished: Promise.resolve(), dispose: vi.fn() }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

describe("PSNCard", () => {
  it("renders nothing without a username", () => {
    const { container } = render(<PSNCard />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders the psnprofiles card for the given username", () => {
    render(<PSNCard username="player1" />);

    const image = screen.getByAltText("PSN Profile: player1");
    expect(image).toHaveAttribute("src", CARD_URL);
    expect(image).toHaveAttribute("draggable", "false");
  });

  it("can be picked up and moved on a desktop", () => {
    stubViewport(true);
    renderDocked();

    fireEvent.pointerDown(card(), { pointerId: 1, button: 0, clientX: 50, clientY: 50 });
    fireEvent.pointerMove(card(), { pointerId: 1, buttons: 1, clientX: 140, clientY: 120 });
    fireEvent.pointerUp(card(), { pointerId: 1, clientX: 140, clientY: 120 });

    expect(card().style.left).not.toBe("");
    expect(card().style.right).toBe("auto");
  });

  it("offers no minimize where it does not float", () => {
    stubViewport(false);
    renderDocked();

    expect(screen.queryByRole("button", { name: "Minimize the PSN card" })).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("pours itself into the dock as the latest trophy on a plinth and comes back", async () => {
    stubViewport(true);
    renderDocked();

    fireEvent.click(screen.getByRole("button", { name: "Minimize the PSN card" }));

    const dock = await screen.findByRole("button", { name: "Open the PSN card again" });
    await waitFor(() => expect(dock).toHaveFocus());
    expect(playGenie).toHaveBeenCalledWith(card(), expect.anything(), {
      direction: "minimize",
      bleed: undefined,
    });
    expect(card()).toHaveAttribute("data-minimized");
    expect(card()).toHaveAttribute("inert");
    expect(fetch).toHaveBeenCalledWith("/api/psn-trophies", expect.anything());
    await waitFor(() =>
      expect(dock.querySelector("[data-trophy-podium-miniature]")).toHaveAttribute(
        "data-grade",
        "gold",
      ),
    );
    expect(dock.querySelector("[data-dock-target] image")).toHaveAttribute("href", TROPHY_ICON);
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull();

    fireEvent.click(dock);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Minimize the PSN card" })).toHaveFocus(),
    );
    expect(card()).not.toHaveAttribute("data-minimized");
    expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBe("0");
  });

  it("starts in the dock on a visit's first page", async () => {
    window.sessionStorage.clear();
    stubViewport(true);
    renderDocked();

    expect(
      await screen.findByRole("button", { name: "Open the PSN card again" }),
    ).not.toHaveAttribute("data-empty");
    expect(card()).toHaveAttribute("data-minimized");
    expect(playGenie).not.toHaveBeenCalled();
  });
});
