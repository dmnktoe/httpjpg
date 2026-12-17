import { act, render, screen } from "@testing-library/react";
import { token } from "styled-system/tokens";

import { MouseTrail } from "./mouse-trail";

const { mockReducedMotion } = vi.hoisted(() => ({
  mockReducedMotion: vi.fn<() => boolean | null>(),
}));
vi.mock("motion/react", () => ({ useReducedMotion: () => mockReducedMotion() }));

let clock = 0;

function moveMouse(x: number, y: number) {
  clock += 100;
  act(() => {
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y }));
  });
}

beforeEach(() => {
  clock = 0;
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  mockReducedMotion.mockReturnValue(false);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MouseTrail", () => {
  it("renders the trail overlay by default", () => {
    const { container } = render(<MouseTrail />);
    expect(container.firstChild).not.toBeNull();
  });

  it("renders nothing when reduced motion is preferred", () => {
    mockReducedMotion.mockReturnValue(true);
    const { container } = render(<MouseTrail />);
    expect(container.firstChild).toBeNull();
  });

  it("spawns a particle at the pointer position", () => {
    render(<MouseTrail character="✧" />);

    moveMouse(40, 80);

    const particle = screen.getByText("✧");
    expect(particle).toHaveStyle({ left: "40px", top: "80px" });
  });

  it("follows the page theme by default", () => {
    render(<MouseTrail character="✧" />);

    moveMouse(10, 10);

    expect(screen.getByText("✧").style.color).toBe(
      `var(--work-accent, ${token.var("colors.pageFg")})`,
    );
  });

  it("applies the configured color and size to each particle", () => {
    render(<MouseTrail character="✧" color="red" size="16px" />);

    moveMouse(10, 10);

    expect(screen.getByText("✧")).toHaveStyle({ color: "rgb(255, 0, 0)", fontSize: "16px" });
  });

  it("removes its listener on unmount", () => {
    const removeEventListener = vi.spyOn(window, "removeEventListener");

    const { unmount } = render(<MouseTrail />);
    unmount();

    expect(removeEventListener).toHaveBeenCalledWith("pointermove", expect.any(Function));
  });

  it("throttles pointer moves closer together than 30ms", () => {
    render(<MouseTrail character="✧" />);

    moveMouse(10, 10);
    expect(screen.getAllByText("✧")).toHaveLength(1);

    clock += 10;
    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 20, clientY: 20 }));
    });
    expect(screen.getAllByText("✧")).toHaveLength(1);
  });

  it("drops the oldest particle once the trail is full", () => {
    render(<MouseTrail character="✧" count={2} />);

    moveMouse(10, 10);
    moveMouse(20, 20);
    moveMouse(30, 30);

    const particles = screen.getAllByText("✧");
    expect(particles).toHaveLength(2);
    expect(particles[0]).toHaveStyle({ left: "20px", top: "20px" });
    expect(particles[1]).toHaveStyle({ left: "30px", top: "30px" });
  });

  it("expires particles whose lifetime has elapsed", () => {
    let rafCb: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCb = cb;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    render(<MouseTrail character="✧" lifetime={100} />);
    moveMouse(10, 10);
    expect(screen.getByText("✧")).toBeInTheDocument();

    clock += 200;
    act(() => {
      rafCb?.(0);
    });
    expect(screen.queryByText("✧")).not.toBeInTheDocument();
  });

  it("asks for no frames while the pointer rests", () => {
    let rafCb: FrameRequestCallback | undefined;
    const requestFrame = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCb = cb;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    render(<MouseTrail character="✧" lifetime={100} />);
    expect(requestFrame).not.toHaveBeenCalled();

    moveMouse(10, 10);
    expect(requestFrame).toHaveBeenCalledTimes(1);

    clock += 200;
    act(() => {
      rafCb?.(0);
    });
    expect(requestFrame).toHaveBeenCalledTimes(1);
  });
});
