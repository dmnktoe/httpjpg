import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { NotFoundScreen } from "./not-found-screen";

describe("NotFoundScreen", () => {
  afterEach(cleanup);

  it("renders the 404 message", () => {
    render(<NotFoundScreen />);
    expect(screen.getByRole("heading", { level: 1, name: "⇝404⇝" })).toBeInTheDocument();
    expect(screen.getByLabelText("404 — page not found")).toBeInTheDocument();
    expect(screen.queryByText("page_not_found")).not.toBeInTheDocument();
  });

  it("links back to the home page", () => {
    render(<NotFoundScreen />);
    expect(screen.getByRole("link", { name: /back to/i })).toHaveAttribute("href", "/");
  });
});
