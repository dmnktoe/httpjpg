import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, vi } from "vitest";

import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

vi.mock("./dock-stage", () => {
  throw new Error("chunk failed to load");
});

import { DockProvider, useDockItem } from "./dock-provider";

const minimizedFlag = createVisitFlag("test:dock:offline");

function Widget() {
  const minimized = useVisitFlag(minimizedFlag);
  const dock = useDockItem({
    id: "feed",
    label: "feed",
    tile: null,
    minimized,
    enabled: true,
    getWindow: () => document.querySelector<HTMLElement>("[data-testid='feed']"),
    setMinimized: minimizedFlag.write,
  });
  return (
    <div data-testid="feed" data-hidden={dock.hidden || undefined}>
      <button type="button" onClick={dock.minimize}>
        Minimize feed
      </button>
    </div>
  );
}

afterEach(() => {
  window.sessionStorage.clear();
});

describe("DockProvider without its dock", () => {
  it("shows a window minimized on an earlier page again rather than lose it", async () => {
    minimizedFlag.write(true);
    render(
      <DockProvider>
        <Widget />
      </DockProvider>,
    );

    await waitFor(() => expect(minimizedFlag.read()).toBe(false));
    expect(screen.getByTestId("feed")).not.toHaveAttribute("data-hidden");
  });

  it("leaves the window where it is when the dock cannot load", async () => {
    render(
      <DockProvider>
        <Widget />
      </DockProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Minimize feed" }));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(screen.getByTestId("feed")).not.toHaveAttribute("data-hidden");
    expect(minimizedFlag.read()).toBe(false);
  });
});
