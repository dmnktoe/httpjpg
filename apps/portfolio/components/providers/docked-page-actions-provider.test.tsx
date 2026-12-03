import { PageActions } from "@httpjpg/ui";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { DockProvider } from "./dock-provider";
import { DockedPageActionsProvider } from "./docked-page-actions-provider";

const HREF = "https://example.com/";
const IMAGE = "https://example.com/cover.jpg";
const DOCK_LINK = { name: "Open the live site" };

function stubViewport(floating: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("min-width") ? floating : false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
}

function page(href?: string) {
  return (
    <DockProvider>
      <DockedPageActionsProvider>
        {href && <PageActions href={href} accentColor="#ec6839" image={IMAGE} />}
      </DockedPageActionsProvider>
    </DockProvider>
  );
}

beforeAll(() => Promise.all([import("./dock-stage"), import("./dock-tiles")]));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("DockedPageActionsProvider", () => {
  it("carries the live URL into the dock as a webloc with the page's picture from lg up", async () => {
    stubViewport(true);
    render(page(HREF));

    const link = await screen.findByRole("link", DOCK_LINK);
    expect(link).toHaveAttribute("href", HREF);
    await waitFor(() => expect(link.querySelector("[data-webloc-miniature]")).not.toBeNull());
    expect(link.querySelector("[data-webloc-miniature] image")).toHaveAttribute("href", IMAGE);
    expect(screen.getByRole("link", { name: /open external preview/ }).className).toContain(
      "lg:jpg-d_none",
    );
  });

  it("leaves the live URL to its pill below lg", async () => {
    stubViewport(false);
    render(page(HREF));

    expect(screen.getByRole("link", { name: /open external preview/ })).toHaveAttribute(
      "href",
      HREF,
    );
    await Promise.resolve();
    expect(screen.queryByRole("link", DOCK_LINK)).toBeNull();
  });

  it("takes the webloc out again on a page without a live URL", async () => {
    stubViewport(true);
    const { rerender } = render(page(HREF));
    await screen.findByRole("link", DOCK_LINK);

    rerender(page());

    await waitFor(() => expect(screen.queryByRole("link", DOCK_LINK)).toBeNull());
  });
});
