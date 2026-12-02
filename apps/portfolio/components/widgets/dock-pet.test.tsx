import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { DockProvider } from "@/components/providers/dock-provider";

import { DockPet } from "./dock-pet";

const OUT_KEY = "httpjpg:dock-pet-out";

function stubViewport({ floating = true, reduced = false } = {}) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("reduced-motion")
        ? reduced
        : query.includes("min-width")
          ? floating
          : false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
}

function renderPet() {
  return render(
    <DockProvider>
      <DockPet />
    </DockProvider>,
  );
}

function pet(): HTMLElement | null {
  return document.querySelector("[data-dock-pet]");
}

let frames: FrameRequestCallback[] = [];

function advance(ms: number) {
  const step = 1000 / 60;
  for (let t = 0; t < ms; t += step) {
    const due = frames;
    frames = [];
    act(() => {
      for (const callback of due) {
        callback(performance.now() + t);
      }
    });
  }
}

beforeAll(() =>
  Promise.all([
    import("@/components/providers/dock-stage"),
    import("@/components/providers/dock-tiles"),
  ]),
);

beforeEach(() => {
  frames = [];
  stubViewport();
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
});

describe("DockPet", () => {
  it("sleeps in its basket in the dock until it is let out", async () => {
    renderPet();

    const basket = await screen.findByRole("button", { name: "Let the pet out" });
    await waitFor(() =>
      expect(basket.querySelector("[data-dock-pet-miniature]")).toHaveAttribute("data-home"),
    );
    expect(pet()).toBeNull();

    fireEvent.click(basket);

    await waitFor(() => expect(pet()).not.toBeNull());
    expect(window.sessionStorage.getItem(OUT_KEY)).toBe("1");
    await waitFor(() =>
      expect(
        screen
          .getByRole("button", { name: "Call the pet home" })
          .querySelector("[data-dock-pet-miniature]"),
      ).not.toHaveAttribute("data-home"),
    );
  });

  it("comes home when its basket is clicked again", async () => {
    window.sessionStorage.setItem(OUT_KEY, "1");
    renderPet();

    fireEvent.click(await screen.findByRole("button", { name: "Call the pet home" }));

    await waitFor(() => expect(pet()).toBeNull());
    expect(window.sessionStorage.getItem(OUT_KEY)).toBeNull();
  });

  it("moves by transform, jumps when poked and dangles when carried", async () => {
    window.sessionStorage.setItem(OUT_KEY, "1");
    renderPet();
    await waitFor(() => expect(pet()).not.toBeNull());
    const sprite = pet() as HTMLElement;

    advance(1000);
    expect(sprite.style.transform).toMatch(/^translate3d\(/);

    fireEvent.click(sprite, { detail: 0 });
    expect(sprite.querySelector("[data-pose]")).toHaveAttribute("data-pose", "surprised");

    advance(1500);
    fireEvent.pointerDown(sprite, { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(sprite, { pointerId: 1, clientX: 200, clientY: 120 });
    expect(sprite.querySelector("[data-pose]")).toHaveAttribute("data-pose", "surprised");
    fireEvent.pointerUp(sprite, { pointerId: 1, clientX: 200, clientY: 120 });

    advance(1500);
    expect(sprite.querySelector("[data-pose]")).not.toHaveAttribute("data-pose", "surprised");
  });

  it("sits still for reduced motion", async () => {
    stubViewport({ reduced: true });
    window.sessionStorage.setItem(OUT_KEY, "1");
    renderPet();
    await waitFor(() => expect(pet()).not.toBeNull());
    const sprite = pet() as HTMLElement;
    const before = sprite.style.transform;

    advance(3000);

    expect(sprite.style.transform).toBe(before);
  });

  it("stays away below lg", () => {
    stubViewport({ floating: false });
    window.sessionStorage.setItem(OUT_KEY, "1");
    renderPet();

    expect(screen.queryByRole("button", { name: "Call the pet home" })).toBeNull();
    expect(pet()).toBeNull();
  });
});
