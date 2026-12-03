import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import RootNotFound from "../../not-found";
import NotFound from "./not-found";

describe("PortfolioNotFound", () => {
  it("renders the same screen as the root 404", () => {
    const { container } = render(<NotFound />);
    const ownMarkup = container.innerHTML;
    const { container: root } = render(<RootNotFound />);

    expect(ownMarkup).toBe(root.innerHTML);
    expect(screen.getAllByRole("heading", { level: 1, name: "⇝404⇝" })).toHaveLength(2);
  });

  it("links back to the home page", () => {
    render(<NotFound />);
    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute("href", "/");
  });
});
