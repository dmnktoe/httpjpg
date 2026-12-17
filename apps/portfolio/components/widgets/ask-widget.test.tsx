import { OPEN_SEARCH_EVENT } from "@httpjpg/ui";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockPush = vi.fn();

const mockPathname = vi.fn(() => "/");

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname(),
}));

vi.mock("@httpjpg/analytics", () => ({
  trackSearchOpen: vi.fn(),
  trackSearchSelect: vi.fn(),
  trackAskSubmit: vi.fn(),
  trackAskComplete: vi.fn(),
  trackAskError: vi.fn(),
  trackAskAction: vi.fn(),
}));

import {
  trackAskAction,
  trackAskComplete,
  trackAskError,
  trackAskSubmit,
  trackSearchOpen,
  trackSearchSelect,
} from "@httpjpg/analytics";

import { AskWidget } from "./ask-widget";

const SEARCH_PAYLOAD = {
  results: [
    { id: "1", title: "Brutalist Portfolio", href: "/work/brutalist", kind: "work" },
    { id: "2", title: "External Thing", href: "https://example.com/thing", kind: "work" },
  ],
  suggestions: ["Brutalist Portfolio"],
};

function ndjson(lines: unknown[]): ReadableStream<Uint8Array> {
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

interface FetchRoutes {
  search?: unknown;
  searchOk?: boolean;
  askBody?: ReadableStream<Uint8Array> | null;
  askOk?: boolean;
  askStatus?: number;
  askHeaders?: Headers;
}

function mockFetch(routes: FetchRoutes = {}) {
  const fetchMock = vi.fn(async (url: string) => {
    if (String(url).startsWith("/api/ask")) {
      return {
        ok: routes.askOk ?? true,
        status: routes.askStatus ?? 200,
        headers: routes.askHeaders ?? new Headers(),
        body: routes.askBody === undefined ? ndjson([]) : routes.askBody,
      };
    }
    return {
      ok: routes.searchOk ?? true,
      status: 200,
      json: async () => routes.search ?? SEARCH_PAYLOAD,
    };
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function openPalette() {
  fireEvent.keyDown(window, { key: "k", metaKey: true });
}

async function type(value: string) {
  fireEvent.change(screen.getByRole("combobox"), { target: { value } });
  await waitFor(() => expect(screen.getByRole("combobox")).toHaveValue(value));
}

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  mockPathname.mockReturnValue("/");
  mockFetch();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("AskWidget", () => {
  it("stays closed until the keyboard shortcut fires", () => {
    render(<AskWidget />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    openPalette();

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(trackSearchOpen).toHaveBeenCalledWith("keyboard");
  });

  it("opens when the header trigger asks it to", () => {
    render(<AskWidget />);

    fireEvent(window, new CustomEvent(OPEN_SEARCH_EVENT));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(trackSearchOpen).toHaveBeenCalledWith("trigger");
  });

  it("stays open when the trigger fires again", () => {
    render(<AskWidget />);

    fireEvent(window, new CustomEvent(OPEN_SEARCH_EVENT));
    fireEvent(window, new CustomEvent(OPEN_SEARCH_EVENT));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(trackSearchOpen).toHaveBeenCalledTimes(1);
  });

  it("closes itself when the route changes underneath it", () => {
    const { rerender } = render(<AskWidget />);
    openPalette();
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    mockPathname.mockReturnValue("/work/brutalist");
    rerender(<AskWidget />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it.each([
    ["the route changes", "route"],
    ["the shortcut closes it", "shortcut"],
  ])("stops a streaming answer when %s", async (_, how) => {
    // A stream that never ends: only an abort can stop it.
    const fetchMock = mockFetch({ askBody: new ReadableStream() });
    const { rerender } = render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /ask/i }));
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith("/api/ask", expect.objectContaining({})),
    );
    const askCall = fetchMock.mock.calls.find(([url]) => url === "/api/ask") as unknown as [
      string,
      RequestInit,
    ];

    if (how === "route") {
      mockPathname.mockReturnValue("/work/brutalist");
      rerender(<AskWidget />);
    } else {
      openPalette();
    }

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(askCall[1].signal?.aborted).toBe(true);
  });

  it("toggles closed on a second shortcut press", () => {
    render(<AskWidget />);

    openPalette();
    openPalette();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("searches as the user types and renders the results and suggestions", async () => {
    render(<AskWidget />);
    openPalette();

    await type("brutal");

    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
    expect(screen.getAllByRole("option")[0]).toHaveTextContent("Brutalist Portfolio");
    expect(screen.getByRole("button", { name: "Brutalist Portfolio" })).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "/api/search?q=brutal",
      expect.objectContaining({ signal: expect.anything() }),
    );
  });

  it("shows a remembered query as searching, not as no matches, when it opens again", async () => {
    render(<AskWidget />);
    openPalette();
    await type("brutal");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));

    openPalette();
    openPalette();

    expect(screen.getByRole("combobox")).toHaveValue("brutal");
    expect(screen.queryByText("no matches")).not.toBeInTheDocument();
    expect(screen.queryByText(/no matches for/)).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
  });

  it("does not search on a blank query", async () => {
    render(<AskWidget />);
    openPalette();

    await type("   ");

    await waitFor(() => expect(screen.getByText("type to search")).toBeInTheDocument());
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("clears results when the search request fails", async () => {
    mockFetch({ searchOk: false });
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<AskWidget />);
    openPalette();

    await type("brutal");

    await waitFor(() => expect(screen.getByText("no matches")).toBeInTheDocument());
  });

  it("explains a rate-limited search with the wait the server named", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 429,
        headers: new Headers({ "Retry-After": "41" }),
        json: async () => ({ error: "rate_limited" }),
      })),
    );
    render(<AskWidget />);
    openPalette();

    await type("brutal");

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Too many requests from here. Try again in 41 s.",
      ),
    );
    expect(screen.queryByText(/no matches/)).not.toBeInTheDocument();
  });

  it("routes to an internal result and closes", async () => {
    render(<AskWidget />);
    openPalette();
    await type("brutal");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));

    fireEvent.mouseDown(screen.getAllByRole("option")[0]);

    expect(mockPush).toHaveBeenCalledWith("/work/brutalist");
    expect(trackSearchSelect).toHaveBeenCalledWith({
      kind: "work",
      href: "/work/brutalist",
      queryLength: 6,
      title: "Brutalist Portfolio",
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("offers a query that led somewhere as a recent search next time", async () => {
    render(<AskWidget />);
    openPalette();
    await type("brutal");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
    fireEvent.mouseDown(screen.getAllByRole("option")[0]);

    openPalette();
    await type("");

    expect(screen.getByRole("button", { name: /brutal/ })).toBeInTheDocument();
  });

  it("opens an external result in a new tab instead of routing", async () => {
    const open = vi.fn();
    vi.stubGlobal("open", open);
    mockFetch();
    render(<AskWidget />);
    openPalette();
    await type("brutal");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));

    fireEvent.mouseDown(screen.getAllByRole("option")[1]);

    expect(open).toHaveBeenCalledWith("https://example.com/thing", "_blank", "noopener,noreferrer");
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("streams an answer with its sources", async () => {
    mockFetch({
      askBody: ndjson([
        { type: "sources", sources: [{ title: "Brutalist Portfolio", href: "/work/brutalist" }] },
        { type: "delta", text: "It is " },
        { type: "delta", text: "a portfolio [1]." },
      ]),
    });
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /ask/i }));

    await waitFor(() =>
      expect(screen.getByText(/It is a portfolio/)).toHaveTextContent("It is a portfolio [1]."),
    );
    expect(screen.getByRole("link", { name: "[1] Brutalist Portfolio" })).toBeInTheDocument();
    expect(trackAskSubmit).toHaveBeenCalledWith({ queryLength: 13 });
    expect(trackAskComplete).toHaveBeenCalledWith({ hasAction: false, sourceCount: 1 });
  });

  it("surfaces a busy model as a retryable message", async () => {
    mockFetch({ askBody: ndjson([{ type: "error", error: "ai_busy" }]) });
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /ask/i }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/busy/i));
    expect(trackAskError).toHaveBeenCalledWith({ reason: "ai_busy" });
  });

  it("says how long a busy model asked to wait", async () => {
    mockFetch({ askBody: ndjson([{ type: "error", error: "ai_busy", retryAfter: 12 }]) });
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /ask/i }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Try again in 12 s."));
  });

  it("explains a rate limit with the wait the server named", async () => {
    mockFetch({
      askOk: false,
      askStatus: 429,
      askBody: null,
      askHeaders: new Headers({ "Retry-After": "41" }),
    });
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /ask/i }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Too many requests from here. Try again in 41 s.",
      ),
    );
    expect(trackAskError).toHaveBeenCalledWith({ reason: "rate_limited" });
  });

  it("explains a 503 as an unconfigured deployment", async () => {
    mockFetch({ askOk: false, askStatus: 503, askBody: null });
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /ask/i }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/not available on this deployment/i),
    );
    expect(trackAskError).toHaveBeenCalledWith({ reason: "unavailable" });
  });

  it("reports a generic failure for other error statuses", async () => {
    mockFetch({ askOk: false, askStatus: 500, askBody: null });
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /ask/i }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/answer failed/i));
    expect(trackAskError).toHaveBeenCalledWith({ reason: "http_error" });
  });

  it("clears a stale answer when the query changes", async () => {
    mockFetch({ askBody: ndjson([{ type: "delta", text: "old answer" }]) });
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /ask/i }));
    await waitFor(() => expect(screen.getByText("old answer")).toBeInTheDocument());

    await type("something else");

    await waitFor(() => expect(screen.queryByText("old answer")).not.toBeInTheDocument());
  });

  it("hides the ask affordance when AI is disabled but keeps searching", async () => {
    render(<AskWidget askEnabled={false} />);
    openPalette();

    await type("brutal");

    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
    expect(screen.queryByRole("button", { name: /ask/i })).not.toBeInTheDocument();
  });

  it("toggles with Ctrl+K and follows a cited action", async () => {
    mockFetch({
      askBody: ndjson([
        { type: "delta", text: "See this." },
        {
          type: "action",
          action: {
            type: "navigate",
            href: "/work/brutalist",
            title: "Brutalist Portfolio",
            kind: "work",
          },
        },
      ]),
    });
    render(<AskWidget />);
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /ask/i }));
    await waitFor(() => expect(screen.getByText("See this.")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /go to Brutalist Portfolio/ }));
    expect(mockPush).toHaveBeenCalledWith("/work/brutalist");
    expect(trackAskAction).toHaveBeenCalledWith({
      href: "/work/brutalist",
      title: "Brutalist Portfolio",
      kind: "work",
    });
  });

  it("treats a missing search payload as empty and reports a thrown ask", async () => {
    mockFetch({ search: {} });
    render(<AskWidget />);
    openPalette();
    await type("brutal");
    await waitFor(() => expect(screen.getByText("no matches")).toBeInTheDocument());

    mockFetch({
      askOk: true,
      askBody: ndjson([{ type: "error", error: "nope" }]),
    });
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /ask/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/answer failed/i));
    expect(trackAskError).toHaveBeenCalledWith({ reason: "stream_error" });
  });

  it("reports a network failure from ask", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).startsWith("/api/ask")) {
        throw new Error("offline");
      }
      return { ok: true, status: 200, json: async () => SEARCH_PAYLOAD };
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /ask/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/answer failed/i));
    expect(trackAskError).toHaveBeenCalledWith({ reason: "network_error" });
  });

  it("applies a suggestion and ignores an aborted in-flight search", async () => {
    render(<AskWidget />);
    openPalette();
    await type("brutal");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Brutalist Portfolio" })).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Brutalist Portfolio" }));
    expect(screen.getByRole("combobox")).toHaveValue("Brutalist Portfolio");

    let resolveSearch: ((value: unknown) => void) | undefined;
    const pending = new Promise((resolve) => {
      resolveSearch = resolve;
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => pending),
    );
    await type("later");
    openPalette();
    resolveSearch?.({
      ok: true,
      status: 200,
      json: async () => SEARCH_PAYLOAD,
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("treats an ask response without a body as a generic failure", async () => {
    mockFetch({ askOk: true, askBody: null });
    render(<AskWidget />);
    openPalette();
    await type("what is this?");
    await waitFor(() => expect(screen.getByRole("button", { name: /ask/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /ask/i }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/answer failed/i));
  });
});
