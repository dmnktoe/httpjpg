import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SpotifyTrackStatus } from "@/lib/integrations/spotify-status";

const { trackOutboundClick } = vi.hoisted(() => ({ trackOutboundClick: vi.fn() }));
vi.mock("@httpjpg/analytics", () => ({ trackOutboundClick }));

import { SpotifyStatus } from "./spotify-status";

const track: SpotifyTrackStatus = {
  title: "Teardrop",
  artist: "Massive Attack",
  image: "data:image/png;base64,AAAA",
  url: "https://open.spotify.com/track/1",
  isPlaying: true,
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("SpotifyStatus", () => {
  it("holds a loading label until the data arrives", () => {
    render(<SpotifyStatus track={null} loaded={false} />);

    expect(screen.getByText("loading ...")).toBeInTheDocument();
  });

  it("collapses once loaded while nothing is on", () => {
    const { container } = render(<SpotifyStatus track={null} loaded />);

    expect(container).toBeEmptyDOMElement();
  });

  it("links the track that is playing with its cover, title and artist", () => {
    render(<SpotifyStatus track={track} loaded />);

    expect(screen.getByRole("link")).toHaveAttribute("href", track.url);
    expect(document.querySelector(`img[src="${track.image}"]`)).toBeInTheDocument();
    expect(screen.getByText("Teardrop")).toBeInTheDocument();
    expect(screen.getByText("Massive Attack")).toBeInTheDocument();
    expect(screen.getByLabelText("now playing")).toBeInTheDocument();
    expect(screen.queryByText("paused")).not.toBeInTheDocument();
  });

  it("says when the track is paused", () => {
    render(<SpotifyStatus track={{ ...track, isPlaying: false }} loaded />);

    expect(screen.getByText("paused")).toBeInTheDocument();
    expect(screen.queryByLabelText("now playing")).not.toBeInTheDocument();
  });

  it("reports the outbound click", () => {
    render(<SpotifyStatus track={track} loaded />);

    screen.getByRole("link").click();

    expect(trackOutboundClick).toHaveBeenCalledWith({
      destination: "spotify",
      href: track.url,
      label: "Massive Attack – Teardrop",
    });
  });

  it("is plain text with a note glyph without a link or a cover", () => {
    render(<SpotifyStatus track={{ ...track, url: null, image: null }} loaded />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("♪")).toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
  });
});
