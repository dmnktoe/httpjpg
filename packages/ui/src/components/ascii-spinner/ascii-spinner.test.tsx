import { act, render } from "@testing-library/react";

import { AsciiSpinner } from "./ascii-spinner";

describe("AsciiSpinner", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("turns through its frames", () => {
    vi.useFakeTimers();
    const { container } = render(<AsciiSpinner />);

    expect(container).toHaveTextContent("|");
    act(() => vi.advanceTimersByTime(120));
    expect(container).toHaveTextContent("/");
    act(() => vi.advanceTimersByTime(360));
    expect(container).toHaveTextContent("|");
  });
});
