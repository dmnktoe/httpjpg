import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@httpjpg/analytics", () => ({
  trackOutboundClick: vi.fn(),
}));

const { useDockOpener } = vi.hoisted(() => ({
  useDockOpener: vi.fn<(id: string) => (() => void) | undefined>(),
}));
vi.mock("@/components/providers/dock-provider", () => ({ useDockOpener }));

import { trackOutboundClick } from "@httpjpg/analytics";

import type { DiscogsRelease } from "@/lib/integrations/discogs";

import { DiscogsStatus } from "./discogs-status";

const release: DiscogsRelease = {
  title: "Endtroducing.....",
  artist: "DJ Shadow",
  year: "1996",
  format: "Vinyl LP",
  addedAt: "2026-05-01T12:00:00-07:00",
  url: "https://www.discogs.com/release/12345",
  thumb: "https://i.discogs.com/thumb.jpeg",
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useDockOpener.mockReset();
});

describe("DiscogsStatus", () => {
  it("holds a loading label until the data arrives", () => {
    render(<DiscogsStatus release={null} loaded={false} />);

    expect(screen.getByText("loading ...")).toBeInTheDocument();
  });

  it("collapses once loaded with an empty collection", () => {
    const { container } = render(<DiscogsStatus release={null} loaded />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders the newest record with its sleeve", () => {
    render(<DiscogsStatus release={release} loaded />);

    expect(screen.getByText("DJ Shadow — Endtroducing.....")).toBeInTheDocument();
    expect(screen.getByText("1996")).toBeInTheDocument();
    expect(screen.getByText("Vinyl LP")).toBeInTheDocument();
    expect(document.querySelector(`img[src="${release.thumb}"]`)).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", release.url);
  });

  it("opens the record crate from its label while it sits in the dock, and still links out", () => {
    const open = vi.fn();
    useDockOpener.mockReturnValue(open);
    render(<DiscogsStatus release={release} loaded />);

    const link = screen.getByRole("link");
    const opener = screen.getByRole("button", { name: "discogs:" });
    expect(useDockOpener).toHaveBeenCalledWith("record-crate");
    expect(link).toHaveAttribute("href", release.url);
    expect(opener).toHaveAttribute("title", "Open the record crate");

    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(trackOutboundClick).toHaveBeenCalledTimes(1);
    expect(open).not.toHaveBeenCalled();

    fireEvent.click(opener);
    expect(open).toHaveBeenCalledTimes(1);
    expect(trackOutboundClick).toHaveBeenCalledTimes(1);
  });

  it("keeps the line unbreakable, letting only the title ellipsize", () => {
    render(<DiscogsStatus release={{ ...release, format: 'Vinyl 12"' }} loaded />);

    expect(screen.getByText("DJ Shadow — Endtroducing.....")).toHaveClass("jpg-min-w_0");
    expect(screen.getByText('Vinyl 12"')).toHaveClass("jpg-flex-sh_0", "jpg-white-space_nowrap");
    expect(screen.getByText("1996")).toHaveClass("jpg-flex-sh_0");
  });

  it("omits the year and format when they are unknown", () => {
    render(<DiscogsStatus release={{ ...release, year: null, format: null }} loaded />);

    expect(screen.getByText("DJ Shadow — Endtroducing.....")).toBeInTheDocument();
    expect(screen.queryByText("1996")).not.toBeInTheDocument();
    expect(screen.queryByText("Vinyl LP")).not.toBeInTheDocument();
  });

  it("tracks the outbound click", () => {
    render(<DiscogsStatus release={release} loaded />);

    fireEvent.click(screen.getByRole("link"));

    expect(trackOutboundClick).toHaveBeenCalledWith(
      expect.objectContaining({ destination: "discogs", href: release.url }),
    );
  });
});
