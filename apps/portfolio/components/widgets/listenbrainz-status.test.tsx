import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ListenbrainzTrack } from "@/lib/integrations/listenbrainz";

const { trackOutboundClick } = vi.hoisted(() => ({ trackOutboundClick: vi.fn() }));
vi.mock("@httpjpg/analytics", () => ({ trackOutboundClick }));

import { ListenbrainzStatus } from "./listenbrainz-status";

const track: ListenbrainzTrack = {
  title: "Teardrop",
  artist: "Massive Attack",
  album: "Mezzanine",
  url: "https://musicbrainz.org/recording/rec-1",
  image: "https://example.com/cover.jpg",
  nowPlaying: false,
  listenedAt: "2026-11-24T16:00:00.000Z",
  mbid: "rec-1",
};

afterEach(cleanup);

describe("ListenbrainzStatus", () => {
  it("holds a loading label until the data arrives", () => {
    render(<ListenbrainzStatus track={null} loaded={false} />);

    expect(screen.getByText("loading ...")).toBeInTheDocument();
  });

  it("collapses once loaded with no listen", () => {
    const { container } = render(<ListenbrainzStatus track={null} loaded />);

    expect(container).toBeEmptyDOMElement();
  });

  it("links the latest listen with its cover, title and artist", () => {
    render(<ListenbrainzStatus track={track} loaded />);

    expect(screen.getByRole("link")).toHaveAttribute("href", track.url);
    expect(document.querySelector(`img[src="${track.image}"]`)).toBeInTheDocument();
    expect(screen.getByText("Teardrop")).toBeInTheDocument();
    expect(screen.getByText("Massive Attack")).toBeInTheDocument();
  });

  it("reports the outbound click", () => {
    render(<ListenbrainzStatus track={track} loaded />);

    screen.getByRole("link").click();

    expect(trackOutboundClick).toHaveBeenCalledWith({
      destination: "listenbrainz",
      href: track.url,
      label: "Massive Attack – Teardrop",
    });
  });

  it("marks a track that is playing right now", () => {
    const { rerender } = render(<ListenbrainzStatus track={track} loaded />);
    expect(screen.queryByLabelText("now playing")).not.toBeInTheDocument();

    rerender(<ListenbrainzStatus track={{ ...track, nowPlaying: true }} loaded />);
    expect(screen.getByLabelText("now playing")).toBeInTheDocument();
    expect(screen.getByText("Teardrop").getAttribute("style")).toContain("accent-400");
  });

  it("shows every listen so far compactly", () => {
    render(<ListenbrainzStatus track={track} total={48213} loaded />);

    expect(screen.getByLabelText("48213 listens")).toHaveTextContent("48.2K");
  });

  it("leaves out the count and draws a note when there is no cover", () => {
    render(<ListenbrainzStatus track={{ ...track, image: null }} loaded />);

    expect(screen.queryByLabelText(/listens/)).not.toBeInTheDocument();
    expect(document.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByText("♪")).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps the line unbreakable, letting only title and artist ellipsize", () => {
    render(<ListenbrainzStatus track={{ ...track, nowPlaying: true }} total={1200} loaded />);

    expect(screen.getByText("Teardrop").parentElement).toHaveClass("jpg-min-w_0");
    expect(screen.getByText("Massive Attack")).toHaveClass("jpg-min-w_0");
    expect(screen.getByLabelText("now playing")).toHaveClass("jpg-flex-sh_0");
    expect(screen.getByLabelText("1200 listens")).toHaveClass("jpg-flex-sh_0");
  });

  it("shows the track's plays and every listen: ×12 · 48.2K", () => {
    render(<ListenbrainzStatus track={track} total={48213} playCount={12} loaded />);

    expect(screen.getByLabelText("played 12 times")).toHaveTextContent("×12");
    expect(screen.getByLabelText("48213 listens")).toHaveTextContent("48.2K");
  });

  it("labels the line listenbrainz and leaves out plays it does not know", () => {
    render(<ListenbrainzStatus track={track} loaded />);

    expect(screen.getByText("listenbrainz:")).toBeInTheDocument();
    expect(screen.queryByText(/×/)).not.toBeInTheDocument();
  });
});
