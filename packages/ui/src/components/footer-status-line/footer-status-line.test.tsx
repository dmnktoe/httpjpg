import { fireEvent, render, screen } from "@testing-library/react";

import { FooterStatusLine } from "./footer-status-line";
import { FooterStatusLineGlyph } from "./footer-status-line-glyph";
import { FooterStatusLineSeparator } from "./footer-status-line-separator";
import { FooterStatusLineText } from "./footer-status-line-text";
import { FooterStatusLineThumb } from "./footer-status-line-thumb";

describe("FooterStatusLine", () => {
  it("punctuates the label so callers do not carry the colon", () => {
    render(<FooterStatusLine label="discogs">Endtroducing</FooterStatusLine>);

    expect(screen.getByText("discogs:")).toBeInTheDocument();
  });

  it("renders without a label", () => {
    render(<FooterStatusLine>Platinum</FooterStatusLine>);

    expect(screen.getByText("Platinum")).toBeInTheDocument();
    expect(screen.queryByText(":")).not.toBeInTheDocument();
  });

  it("links out safely when given an href", () => {
    render(
      <FooterStatusLine label="letterboxd" href="https://letterboxd.com/film/dune">
        Dune
      </FooterStatusLine>,
    );

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://letterboxd.com/film/dune");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("forwards onClick when the line is a link", () => {
    const onClick = vi.fn();
    render(
      <FooterStatusLine
        label="letterboxd"
        href="https://letterboxd.com/film/dune"
        onClick={onClick}
      >
        Dune
      </FooterStatusLine>,
    );

    fireEvent.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("keeps its link and opens its window from the label", () => {
    const onClick = vi.fn();
    const onOpen = vi.fn();
    render(
      <FooterStatusLine
        label="letterboxd"
        href="https://letterboxd.com/film/dune"
        onClick={onClick}
        onOpen={onOpen}
        openLabel="Open the video store"
      >
        Dune
      </FooterStatusLine>,
    );

    const link = screen.getByRole("link", { name: "Dune" });
    const opener = screen.getByRole("button", { name: "letterboxd:" });
    expect(link).toHaveAttribute("href", "https://letterboxd.com/film/dune");
    expect(link).not.toContainElement(opener);
    expect(opener).toHaveAttribute("title", "Open the video store");
    expect(opener).toHaveAttribute("type", "button");

    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();

    fireEvent.click(opener);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("stays one link when it has a window but no label to open it from", () => {
    render(
      <FooterStatusLine href="https://letterboxd.com/film/dune" onOpen={vi.fn()}>
        Dune
      </FooterStatusLine>,
    );

    expect(screen.getByRole("link")).toHaveAttribute("href", "https://letterboxd.com/film/dune");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("is a button when it opens a window and has no link", () => {
    const onOpen = vi.fn();
    render(
      <FooterStatusLine label="discord" onOpen={onOpen}>
        online
      </FooterStatusLine>,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("opens nothing while loading", () => {
    render(<FooterStatusLine label="discord" onOpen={vi.fn()} loading />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows the placeholder instead of children while loading", () => {
    render(
      <FooterStatusLine label="x" loading>
        a post
      </FooterStatusLine>,
    );

    expect(screen.getByText("loading ...")).toBeInTheDocument();
    expect(screen.queryByText("a post")).not.toBeInTheDocument();
  });

  it("does not link while loading, so there is nothing to click through to yet", () => {
    render(<FooterStatusLine label="x" href="https://x.com/post" loading />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("FooterStatusLineText", () => {
  it("renders its children", () => {
    render(<FooterStatusLineText>Selected Ambient Works</FooterStatusLineText>);

    expect(screen.getByText("Selected Ambient Works")).toBeInTheDocument();
  });

  it("sweeps a live title in lime", () => {
    render(<FooterStatusLineText live>Battlefield 1</FooterStatusLineText>);

    expect(screen.getByText("Battlefield 1").getAttribute("style")).toContain("accent-400");
  });

  it("leaves a title that is not live as plain text", () => {
    render(<FooterStatusLineText>Cities: Skylines</FooterStatusLineText>);

    expect(screen.getByText("Cities: Skylines")).not.toHaveAttribute("style");
  });
});

describe("FooterStatusLineSeparator", () => {
  it("stays out of the accessibility tree", () => {
    render(<FooterStatusLineSeparator />);

    expect(screen.getByText("·")).toHaveAttribute("aria-hidden", "true");
  });

  it("forwards css onto the mark", () => {
    render(<FooterStatusLineSeparator css={{ display: { base: "none", md: "block" } }} />);

    expect(screen.getByText("·")).toHaveClass("jpg-d_none", "md:jpg-d_block");
  });
});

describe("FooterStatusLineThumb", () => {
  it("defaults to a decorative image", () => {
    render(<FooterStatusLineThumb src="https://example.com/a.png" />);

    expect(screen.getByRole("presentation")).toHaveAttribute("src", "https://example.com/a.png");
  });

  it("keeps an explicit alt for images that carry meaning", () => {
    render(<FooterStatusLineThumb src="/images/trophies/platinum.png" alt="platinum trophy" />);

    expect(screen.getByAltText("platinum trophy")).toBeInTheDocument();
  });

  it("draws every thumb as pixel art by default", () => {
    render(<FooterStatusLineThumb src="/images/trophies/gold.png" alt="gold trophy" />);

    expect(screen.getByAltText("gold trophy")).toHaveStyle({ imageRendering: "pixelated" });
  });

  it("smooths an image that opts out", () => {
    render(<FooterStatusLineThumb src="https://example.com/a.png" alt="photo" pixelated={false} />);

    expect(screen.getByAltText("photo")).not.toHaveStyle({ imageRendering: "pixelated" });
  });
});

describe("FooterStatusLineGlyph", () => {
  it("draws a decorative tile on the neutral tokens", () => {
    render(<FooterStatusLineGlyph glyph="♪" />);

    const tile = screen.getByText("♪");
    expect(tile).toHaveAttribute("aria-hidden", "true");
    expect(tile).toHaveClass("jpg-bg_neutral.200", "jpg-c_neutral.600");
  });
});
