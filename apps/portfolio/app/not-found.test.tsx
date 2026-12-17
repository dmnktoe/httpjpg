import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/ui/site-locale-sync", () => ({
  SiteLocaleSync: () => <span data-testid="site-locale-sync" />,
}));

import RootNotFound, { metadata } from "./not-found";

describe("RootNotFound", () => {
  afterEach(cleanup);

  it("renders the 404 screen with the cat", () => {
    render(<RootNotFound />);
    expect(screen.getByRole("heading", { level: 1, name: "⇝404⇝" })).toBeInTheDocument();
    expect(screen.getByLabelText("404 — page not found")).toBeInTheDocument();
    expect(screen.queryByText("page_not_found")).not.toBeInTheDocument();
  });

  it("draws the cat's ears with single backslashes", () => {
    render(<RootNotFound />);
    const cat = screen.getByLabelText("404 — page not found");
    expect(cat.textContent).toContain("/\\___/\\\n");
    expect(cat.textContent).not.toContain("\\\\");
  });

  it("keeps the text off the screen edge and centred", () => {
    render(<RootNotFound />);
    const text = screen.getByText(/doesn't exist or has been moved/);
    expect(text).toHaveClass("jpg-paragraph--align_center");
    expect(text.closest("[style*='--container-max']")).not.toBeNull();
  });

  it("links back to the home page", () => {
    render(<RootNotFound />);
    expect(screen.getByRole("link", { name: /back to home/i })).toHaveAttribute("href", "/");
  });

  it("titles the tab", () => {
    expect(metadata.title).toBe("Not Found");
  });

  it("drops the dark theme and accent a work page left on the document", () => {
    const root = document.documentElement;
    root.dataset.theme = "dark";
    root.dataset.workAccent = "#ff0000";
    root.style.setProperty("--work-accent", "#ff0000");

    render(<RootNotFound />);

    expect(root.dataset.theme).toBe("light");
    expect(root.dataset.workAccent).toBeUndefined();
    expect(root.style.getPropertyValue("--work-accent")).toBe("");
  });

  it("restates the site locale, so a German page's lang does not stay", () => {
    render(<RootNotFound />);

    expect(screen.getByTestId("site-locale-sync")).toBeInTheDocument();
  });
});
