import { act, fireEvent, render as renderUi, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, vi } from "vitest";

import { LazyMotionProvider } from "../lazy-motion-provider/lazy-motion-provider";
import { Dock, type DockItem } from "./dock";

const { mockReducedMotion } = vi.hoisted(() => ({ mockReducedMotion: vi.fn(() => false) }));
vi.mock("motion/react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("motion/react")>()),
  useReducedMotion: () => mockReducedMotion(),
}));

const ITEMS: DockItem[] = [
  { id: "feed", label: "feed", openLabel: "Open the feed window again", content: <i>feed</i> },
  { id: "now-playing", label: "Windowlicker", content: <i data-dock-target="">record</i> },
];

interface FakeBounce {
  target: Element;
  finish: () => void;
}

function stubAnimate(): FakeBounce[] {
  const bounces: FakeBounce[] = [];
  Object.defineProperty(HTMLElement.prototype, "animate", {
    configurable: true,
    writable: true,
    value: vi.fn(function animate(this: HTMLElement) {
      let finish = () => {};
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });
      bounces.push({ target: this, finish });
      return { finished };
    }),
  });
  return bounces;
}

function render(ui: ReactElement) {
  return renderUi(<LazyMotionProvider>{ui}</LazyMotionProvider>);
}

beforeEach(() => {
  mockReducedMotion.mockReturnValue(false);
});

afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, "animate");
});

describe("Dock", () => {
  it("renders nothing without items", () => {
    const { container } = render(<Dock items={[]} onOpen={() => {}} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("is a labelled group with one button per minimized window", () => {
    render(<Dock items={ITEMS} onOpen={() => {}} />);

    expect(screen.getByRole("group", { name: "Dock" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open the feed window again" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open Windowlicker again" })).toBeInTheDocument();
  });

  it("draws each item's miniature, its reflection, a light and a bubble", () => {
    const { container } = render(<Dock items={ITEMS} onOpen={() => {}} />);
    const item = container.querySelector('[data-dock-item="now-playing"]') as HTMLElement;

    expect(item.querySelector("[data-dock-slot]")).toHaveTextContent("record");
    expect(item.querySelector("[data-dock-reflection]")).toHaveTextContent("record");
    expect(item.querySelector("[data-dock-reflection]")).toHaveAttribute("aria-hidden", "true");
    expect(item.querySelector("[data-dock-reflection]")?.className).toContain("paused");
    expect(item.querySelector("[data-dock-light]")).not.toBeNull();
    expect(item.querySelector("[data-dock-label]")).toHaveTextContent("Windowlicker");
    expect(item.style.width).toBe("2.5rem");
  });

  it("leaves a slot empty while its window pours in or out", () => {
    const { container } = render(
      <Dock
        items={[{ ...ITEMS[0], empty: true } as DockItem, ITEMS[1] as DockItem]}
        onOpen={() => {}}
      />,
    );

    expect(container.querySelector('[data-dock-item="feed"]')).toHaveAttribute("data-empty");
    expect(container.querySelector('[data-dock-item="now-playing"]')).not.toHaveAttribute(
      "data-empty",
    );
  });

  it("bounces an item before it opens, and ignores clicks while it bounces", async () => {
    const bounces = stubAnimate();
    const onOpen = vi.fn();
    render(<Dock items={ITEMS} onOpen={onOpen} />);
    const button = screen.getByRole("button", { name: "Open the feed window again" });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(bounces).toHaveLength(2);
    expect(bounces[0]?.target.closest("[data-dock-slot]")).not.toBeNull();
    expect(bounces[1]?.target.closest("[data-dock-reflection]")).not.toBeNull();
    expect(onOpen).not.toHaveBeenCalled();

    await act(async () => bounces[0]?.finish());

    expect(onOpen).toHaveBeenCalledExactlyOnceWith("feed");

    fireEvent.click(button);
    expect(bounces).toHaveLength(4);
  });

  it("does not open when its bounce is cut short, and can be clicked again", async () => {
    const cancels: (() => void)[] = [];
    Object.defineProperty(HTMLElement.prototype, "animate", {
      configurable: true,
      writable: true,
      value: vi.fn(() => ({
        finished: new Promise<void>((_, reject) => {
          cancels.push(() => reject(new DOMException("cancelled", "AbortError")));
        }),
      })),
    });
    const cancel = () => {
      for (const cancelOne of cancels) {
        cancelOne();
      }
    };
    const onOpen = vi.fn();
    render(<Dock items={ITEMS} onOpen={onOpen} />);
    const button = screen.getByRole("button", { name: "Open the feed window again" });

    fireEvent.click(button);
    await act(async () => cancel());
    fireEvent.click(button);

    expect(onOpen).not.toHaveBeenCalled();
    expect(HTMLElement.prototype.animate).toHaveBeenCalledTimes(4);
  });

  it("opens at once for visitors who asked for less motion", () => {
    mockReducedMotion.mockReturnValue(true);
    const bounces = stubAnimate();
    const onOpen = vi.fn();
    render(<Dock items={ITEMS} onOpen={onOpen} />);

    fireEvent.click(screen.getByRole("button", { name: "Open Windowlicker again" }));

    expect(bounces).toHaveLength(0);
    expect(onOpen).toHaveBeenCalledWith("now-playing");
  });

  it("opens at once where the browser cannot animate", () => {
    const onOpen = vi.fn();
    render(<Dock items={ITEMS} onOpen={onOpen} />);

    fireEvent.click(screen.getByRole("button", { name: "Open Windowlicker again" }));

    expect(onOpen).toHaveBeenCalledWith("now-playing");
  });

  it("grows the items near the pointer and shrinks them back when it leaves", async () => {
    render(<Dock items={ITEMS} onOpen={() => {}} />);
    const dock = screen.getByRole("group", { name: "Dock" });
    const button = screen.getByRole("button", { name: "Open the feed window again" });

    fireEvent.pointerEnter(dock);
    fireEvent.pointerMove(dock, { pointerType: "mouse", clientX: 0 });

    await waitFor(() => expect(Number.parseFloat(button.style.width)).toBeGreaterThan(4));

    fireEvent.pointerLeave(dock);

    await waitFor(() => expect(button.style.width).toBe("2.5rem"));
  });

  it("ignores touch, which has no pointer to follow", async () => {
    render(<Dock items={ITEMS} onOpen={() => {}} />);
    const button = screen.getByRole("button", { name: "Open the feed window again" });

    fireEvent.pointerMove(screen.getByRole("group"), { pointerType: "touch", clientX: 0 });
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(button.style.width).toBe("2.5rem");
  });

  it("magnifies a keyboard-focused item, not a clicked one", async () => {
    render(<Dock items={ITEMS} onOpen={() => {}} />);
    const button = screen.getByRole("button", { name: "Open the feed window again" });
    const matches = vi.spyOn(button, "matches");

    matches.mockReturnValue(false);
    fireEvent.focus(button);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(button.style.width).toBe("2.5rem");

    matches.mockImplementation(() => {
      throw new SyntaxError("unsupported selector");
    });
    fireEvent.focus(button);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(button.style.width).toBe("2.5rem");

    matches.mockReturnValue(true);
    fireEvent.focus(button);
    await waitFor(() => expect(Number.parseFloat(button.style.width)).toBeGreaterThan(4));

    fireEvent.blur(button);
    await waitFor(() => expect(button.style.width).toBe("2.5rem"));
  });

  it("measures no slot while the pointer is away, so loading forces no layout", () => {
    const measure = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect");

    render(<Dock items={ITEMS} onOpen={() => {}} />);

    expect(measure).not.toHaveBeenCalled();
    measure.mockRestore();
  });

  it("stays still for visitors who asked for less motion", async () => {
    mockReducedMotion.mockReturnValue(true);
    render(<Dock items={ITEMS} onOpen={() => {}} />);
    const button = screen.getByRole("button", { name: "Open the feed window again" });

    fireEvent.pointerMove(screen.getByRole("group"), { pointerType: "mouse", clientX: 0 });
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(button.style.width).toBe("2.5rem");
  });

  it("opens room for a window that joins later instead of jumping wider", async () => {
    const { rerender } = render(<Dock items={ITEMS.slice(0, 1)} onOpen={() => {}} />);

    rerender(
      <LazyMotionProvider>
        <Dock items={ITEMS} onOpen={() => {}} />
      </LazyMotionProvider>,
    );
    const joining = screen.getByRole("button", { name: "Open Windowlicker again" });

    expect(Number.parseFloat(joining.style.width)).toBeLessThan(0.5);
    await waitFor(() => expect(joining.style.width).toBe("2.5rem"));
    expect(joining.style.marginLeft).toBe("0.25rem");
  });

  it("closes the gap of a window that leaves before it is gone", async () => {
    const { rerender } = render(<Dock items={ITEMS} onOpen={() => {}} />);
    const leaving = screen.getByRole("button", { name: "Open Windowlicker again" });

    rerender(
      <LazyMotionProvider>
        <Dock items={ITEMS.slice(0, 1)} onOpen={() => {}} />
      </LazyMotionProvider>,
    );

    expect(leaving).toBeInTheDocument();
    expect(leaving).toHaveAttribute("inert");
    await waitFor(() => expect(leaving).not.toBeInTheDocument());
  });

  it("sinks out of sight once the last window has left, instead of vanishing", async () => {
    const { rerender } = render(<Dock items={ITEMS.slice(0, 1)} onOpen={() => {}} />);

    rerender(
      <LazyMotionProvider>
        <Dock items={[]} onOpen={() => {}} />
      </LazyMotionProvider>,
    );

    expect(screen.getByRole("group", { name: "Dock" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("group", { name: "Dock" })).toBeNull());
  });

  it("comes back up when a window joins while it sinks", async () => {
    const { rerender } = render(<Dock items={ITEMS.slice(0, 1)} onOpen={() => {}} />);
    rerender(
      <LazyMotionProvider>
        <Dock items={[]} onOpen={() => {}} />
      </LazyMotionProvider>,
    );
    rerender(
      <LazyMotionProvider>
        <Dock items={ITEMS.slice(1)} onOpen={() => {}} />
      </LazyMotionProvider>,
    );

    await waitFor(() =>
      expect(
        document.querySelector<HTMLElement>("[data-dock-presence]")?.style.opacity ?? "1",
      ).toBe("1"),
    );
    expect(screen.getByRole("button", { name: "Open Windowlicker again" })).toBeInTheDocument();
  });

  describe("links", () => {
    const LINK: DockItem = {
      id: "preview",
      label: "preview ↗",
      openLabel: "Open the live site",
      href: "https://example.com/",
      content: <i>webloc</i>,
    };

    it("stands behind a separator as a link to a new tab, without a light", () => {
      const { container } = render(<Dock items={[ITEMS[0] as DockItem, LINK]} onOpen={() => {}} />);
      const link = screen.getByRole("link", { name: "Open the live site" });

      expect(link).toHaveAttribute("href", "https://example.com/");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link.querySelector("[data-dock-light]")).toBeNull();
      expect(container.querySelector("[data-dock-separator]")?.nextElementSibling).toBe(link);
    });

    it("bounces, then opens the link in a new tab", async () => {
      const bounces = stubAnimate();
      const open = vi.spyOn(window, "open").mockReturnValue(null);
      render(<Dock items={[LINK]} onOpen={() => {}} />);
      const link = screen.getByRole("link", { name: "Open the live site" });

      expect(fireEvent.click(link)).toBe(false);
      expect(open).not.toHaveBeenCalled();
      await act(async () => bounces[0]?.finish());

      expect(open).toHaveBeenCalledWith("https://example.com/", "_blank", "noopener,noreferrer");
      open.mockRestore();
    });

    it("leaves a modified click to the browser", () => {
      stubAnimate();
      const open = vi.spyOn(window, "open").mockReturnValue(null);
      render(<Dock items={[LINK]} onOpen={() => {}} />);

      expect(fireEvent.click(screen.getByRole("link"), { metaKey: true })).toBe(true);
      expect(open).not.toHaveBeenCalled();
      open.mockRestore();
    });

    it("follows the link at once for visitors who asked for less motion", () => {
      mockReducedMotion.mockReturnValue(true);
      const onOpen = vi.fn();
      render(<Dock items={[LINK]} onOpen={onOpen} />);

      expect(fireEvent.click(screen.getByRole("link"))).toBe(true);
      expect(onOpen).not.toHaveBeenCalled();
    });
  });

  describe("actions", () => {
    const ACTION: DockItem = {
      id: "minimize-all",
      label: "minimize all",
      openLabel: "Minimize all windows",
      action: true,
      content: <i>windows</i>,
    };

    it("stands behind the separator as a button without a light", () => {
      const { container } = render(
        <Dock items={[ITEMS[0] as DockItem, ACTION]} onOpen={() => {}} />,
      );
      const button = screen.getByRole("button", { name: "Minimize all windows" });

      expect(button).toHaveAttribute("data-dock-action");
      expect(button.querySelector("[data-dock-light]")).toBeNull();
      expect(button.querySelector("[data-dock-label]")).toHaveTextContent("minimize all");
      expect(container.querySelector("[data-dock-separator]")?.nextElementSibling).toBe(button);
    });

    it("bounces, then runs", async () => {
      const bounces = stubAnimate();
      const onOpen = vi.fn();
      render(<Dock items={[ACTION]} onOpen={onOpen} />);

      fireEvent.click(screen.getByRole("button", { name: "Minimize all windows" }));
      expect(onOpen).not.toHaveBeenCalled();
      await act(async () => bounces[0]?.finish());

      expect(onOpen).toHaveBeenCalledExactlyOnceWith("minimize-all");
    });
  });

  it("adds and drops windows at once for visitors who asked for less motion", () => {
    mockReducedMotion.mockReturnValue(true);
    const { rerender } = render(<Dock items={ITEMS.slice(0, 1)} onOpen={() => {}} />);

    rerender(
      <LazyMotionProvider>
        <Dock items={ITEMS} onOpen={() => {}} />
      </LazyMotionProvider>,
    );

    expect(screen.getByRole("button", { name: "Open Windowlicker again" }).style.width).toBe(
      "2.5rem",
    );
  });
});
