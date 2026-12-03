import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import RootNotFound, { metadata } from "./not-found";

describe("RootNotFound", () => {
  afterEach(cleanup);

  it("renders the 404 screen with the cat", () => {
    render(<RootNotFound />);
    expect(screen.getByRole("heading", { level: 1, name: "⇝404⇝" })).toBeInTheDocument();
    expect(screen.getByLabelText("404 — page not found")).toBeInTheDocument();
    expect(screen.queryByText("page_not_found")).not.toBeInTheDocument();
  });

  it("links back to the home page", () => {
    render(<RootNotFound />);
    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute("href", "/");
  });

  it("titles the tab", () => {
    expect(metadata.title).toBe("Not Found");
  });
});
