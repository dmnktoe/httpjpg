import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MinimizeBadge } from "./minimize-badge";

describe("MinimizeBadge", () => {
  it("is a labelled button that minimizes", () => {
    const onMinimize = vi.fn();
    render(<MinimizeBadge label="Minimize the card" onMinimize={onMinimize} />);

    fireEvent.click(screen.getByRole("button", { name: "Minimize the card" }));

    expect(onMinimize).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("sits inside the corner by default and outside it on request", () => {
    const { rerender } = render(<MinimizeBadge label="Minimize" onMinimize={() => {}} />);
    const inside = screen.getByRole("button").className;

    rerender(<MinimizeBadge label="Minimize" onMinimize={() => {}} placement="outside" />);

    expect(screen.getByRole("button").className).not.toBe(inside);
  });
});
