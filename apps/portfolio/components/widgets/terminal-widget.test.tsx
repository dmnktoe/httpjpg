import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { playGenie, push } = vi.hoisted(() => ({ playGenie: vi.fn(), push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@httpjpg/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/ui")>()),
  playGenie,
}));
vi.mock("@httpjpg/analytics", () => ({
  trackAskSubmit: vi.fn(),
  trackAskComplete: vi.fn(),
  trackAskError: vi.fn(),
}));

import { trackAskComplete, trackAskError } from "@httpjpg/analytics";

import { DockProvider } from "@/components/providers/dock-provider";
import type { TerminalFs } from "@/lib/terminal/fs";

import { TerminalWidget } from "./terminal-widget";

const MINIMIZED_KEY = "httpjpg:terminal-minimized";

const FS: TerminalFs = {
  projects: [{ name: "sync", title: "WP Sync", href: "/work/sync", external: false }],
  websites: [{ name: "healform", title: "Healform", href: "https://healform.de", external: true }],
  pages: [],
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

function renderTerminal(askEnabled = true) {
  return render(
    <DockProvider>
      <TerminalWidget fs={FS} version="v2.19.0" askEnabled={askEnabled} />
    </DockProvider>,
  );
}

function input(): HTMLInputElement {
  return screen.getByRole("textbox", { name: "Terminal command" });
}

function type(command: string) {
  fireEvent.change(input(), { target: { value: command } });
  fireEvent.submit(input());
}

function log(): string {
  return Array.from(
    document.querySelectorAll("[data-terminal-line]"),
    (line) => line.textContent,
  ).join("\n");
}

function stream(lines: object[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const line of lines) {
        controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
      }
      controller.close();
    },
  });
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

describe("TerminalWidget", () => {
  it("starts in the dock as a terminal with a blinking cursor", async () => {
    window.sessionStorage.clear();
    renderTerminal();

    const tile = await screen.findByRole("button", { name: "Open the terminal again" });
    await waitFor(() => expect(tile.querySelector("[data-terminal-miniature]")).not.toBeNull());
    expect(document.querySelector("[data-terminal]")).toHaveAttribute("data-minimized");
  });

  it("logs in and lists the work, whose names open it", () => {
    renderTerminal();

    expect(log()).toMatch(/^Last login: .+ on ttys001\ntype help to look around\.$/);
    type("ls projects");
    expect(log()).toContain("guest@httpjpg ~ $ ls projects");

    fireEvent.click(screen.getByRole("button", { name: "sync" }));
    expect(push).toHaveBeenCalledWith("/work/sync");
  });

  it("changes the prompt with cd and opens external work in a new tab", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderTerminal();

    type("cd websites");
    expect(screen.getByRole("log").querySelector("[data-terminal-prompt]")?.textContent).toContain(
      "guest@httpjpg ~/websites $ ",
    );
    type("open healform");

    expect(open).toHaveBeenCalledWith("https://healform.de", "_blank", "noopener,noreferrer");
    open.mockRestore();
  });

  it("completes with tab and walks the history with the arrows", () => {
    renderTerminal();

    fireEvent.change(input(), { target: { value: "neo" } });
    fireEvent.keyDown(input(), { key: "Tab" });
    expect(input().value).toBe("neofetch ");

    type("whoami");
    type("date");
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(input().value).toBe("date");
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(input().value).toBe("whoami");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(input().value).toBe("");
  });

  it("finds through the search and opens a numbered result", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ results: [{ title: "WP Sync", href: "/work/sync", kind: "work" }] }),
      ),
    );
    renderTerminal();

    type("find sync");
    await waitFor(() => expect(log()).toContain("[1] WP Sync"));
    expect(fetch).toHaveBeenCalledWith("/api/search?q=sync&limit=8", expect.anything());

    type("open 1");
    expect(push).toHaveBeenCalledWith("/work/sync");
  });

  it("streams an answer and lists the sources it cites", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            stream([
              {
                type: "sources",
                sources: [
                  { title: "WP Sync", href: "/work/sync" },
                  { title: "Atlas", href: "/work/atlas" },
                ],
              },
              { type: "delta", text: "In 2023 the sync came out " },
              { type: "delta", text: "[1]." },
            ]),
          ),
      ),
    );
    renderTerminal();

    type('ask "what was 2023?"');

    await waitFor(() => expect(log()).toContain("In 2023 the sync came out [1]."));
    await waitFor(() => expect(log()).toContain("[1] WP Sync"));
    expect(log()).not.toContain("Atlas");
    expect(trackAskComplete).toHaveBeenCalledWith({ hasAction: false, sourceCount: 2 });
  });

  it("says when asking is rate limited", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 429, headers: { "Retry-After": "30" } })),
    );
    renderTerminal();

    type("ask hi");

    await waitFor(() => expect(log()).toContain("ask: too many questions — try again in 30s"));
    expect(trackAskError).toHaveBeenCalledWith({ reason: "rate_limited" });
  });

  it("goes back into the dock with the red light and with exit", async () => {
    renderTerminal();

    fireEvent.click(screen.getByRole("button", { name: "Close the terminal window" }));
    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());

    act(() => window.sessionStorage.setItem(MINIMIZED_KEY, "0"));
    cleanup();
    renderTerminal();
    type("exit");
    await waitFor(() => expect(window.sessionStorage.getItem(MINIMIZED_KEY)).toBeNull());
  });

  it("clears the screen", () => {
    renderTerminal();

    type("whoami");
    type("clear");

    expect(log()).toBe("");
  });

  it("stays away below lg", () => {
    stubViewport(false);
    renderTerminal();

    expect(screen.queryByRole("button", { name: "Open the terminal again" })).toBeNull();
  });
});
