import { act, render } from "@testing-library/react";

import { AsciiSpinner } from "./ascii-spinner";

const { mockReducedMotion } = vi.hoisted(() => ({
  mockReducedMotion: vi.fn<() => boolean | null>(),
}));
vi.mock("motion/react", () => ({ useReducedMotion: () => mockReducedMotion() }));

describe("AsciiSpinner", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockReducedMotion.mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("turns through its frames", () => {
    const { container } = render(<AsciiSpinner />);

    expect(container).toHaveTextContent("|");
    act(() => vi.advanceTimersByTime(120));
    expect(container).toHaveTextContent("/");
    act(() => vi.advanceTimersByTime(360));
    expect(container).toHaveTextContent("|");
  });

  it("stands still for reduced motion", () => {
    mockReducedMotion.mockReturnValue(true);
    const { container } = render(<AsciiSpinner />);

    act(() => vi.advanceTimersByTime(480));
    expect(container).toHaveTextContent("|");
  });
});
