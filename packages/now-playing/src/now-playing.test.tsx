import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { NowPlaying } from "./now-playing";

// Keep colour extraction deterministic and synchronous-free.
vi.mock("@httpjpg/spotify", () => ({
  extractVibrantColor: vi.fn().mockResolvedValue(null),
}));

describe("NowPlaying", () => {
  it("renders the track title and artist", () => {
    render(<NowPlaying title="My Song" artist="The Band" autoExtractColor={false} />);
    expect(screen.getByText("My Song")).toBeInTheDocument();
    expect(screen.getByText("The Band")).toBeInTheDocument();
  });

  it("renders the artwork image when artwork is provided", () => {
    render(
      <NowPlaying
        title="Track"
        artist="Artist"
        artwork="https://img.test/a.jpg"
        vibrantColor="rgba(1, 2, 3, 0.9)"
        autoExtractColor={false}
      />,
    );
    expect(screen.getByAltText("Track artwork")).toBeInTheDocument();
  });

  it("renders the loading skeleton without an image", () => {
    render(<NowPlaying isLoading autoExtractColor={false} />);
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("renders the playing sparkles when isPlaying is true", () => {
    render(<NowPlaying title="t" artist="a" isPlaying autoExtractColor={false} />);
    expect(screen.getByText("✮")).toBeInTheDocument();
  });

  it("supports the lg size variant", () => {
    const { container } = render(
      <NowPlaying title="t" artist="a" size="lg" autoExtractColor={false} />,
    );
    expect(container.querySelector('[data-draggable="true"]')).not.toBeNull();
  });

  it("scopes its neutral fallbacks to a data attribute so the page theme can flip them", () => {
    const { container } = render(<NowPlaying title="t" artist="a" autoExtractColor={false} />);

    expect(container.querySelector("[data-now-playing]")).not.toBeNull();

    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("[data-now-playing] {");
    expect(style).toContain('[data-theme="dark"] [data-now-playing] {');
    // Light keeps neutral.400, dark drops to neutral.700 — same flip direction as pageBorder.
    expect(style).toContain("#A3A3A3");
    expect(style).toContain("#404040");
  });

  it("applies the extracted vibrant color when auto extraction is enabled", async () => {
    const { extractVibrantColor } = await import("@httpjpg/spotify");
    vi.mocked(extractVibrantColor).mockResolvedValueOnce({
      css: "rgb(10, 20, 30)",
      textColor: "#000000",
      withAlpha: (alpha) => `rgba(10, 20, 30, ${alpha})`,
    });

    const { container } = render(
      <NowPlaying title="t" artist="a" artwork="https://img.test/vibrant.jpg" autoExtractColor />,
    );

    expect(extractVibrantColor).toHaveBeenCalledWith("https://img.test/vibrant.jpg");
    await waitFor(() => {
      expect(container.innerHTML).toContain("rgba(10, 20, 30, 0.9)");
    });
  });

  it("has no minimize control unless the caller can minimize it", () => {
    render(<NowPlaying title="t" artist="a" autoExtractColor={false} />);

    expect(screen.queryByRole("button", { name: "Minimize now playing" })).toBeNull();
  });

  it("minimizes through its own control, which never starts a drag or a click on the card", () => {
    const onMinimize = vi.fn();
    const onCardClick = vi.fn();
    render(
      // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
      <div onClick={onCardClick}>
        <NowPlaying title="t" artist="a" autoExtractColor={false} onMinimize={onMinimize} />
      </div>,
    );
    const control = screen.getByRole("button", { name: "Minimize now playing" });

    fireEvent.click(control);

    expect(onMinimize).toHaveBeenCalledTimes(1);
    expect(onCardClick).not.toHaveBeenCalled();
    expect(control).toHaveClass("no-drag");
    expect(control).toHaveAttribute("data-now-playing-minimize");
  });

  it("paints the control in the widget's own colours", () => {
    render(
      <NowPlaying
        title="t"
        artist="a"
        autoExtractColor={false}
        vibrantColor="rgba(1, 2, 3, 0.9)"
        textColor="#123456"
        onMinimize={() => {}}
      />,
    );

    expect(screen.getByRole("button", { name: "Minimize now playing" })).toHaveStyle({
      background: "rgba(1, 2, 3, 0.9)",
      color: "#123456",
    });
  });

  it("marks its glow, so the genie softens it after the warp instead of cutting it into bands", () => {
    const { container } = render(
      <NowPlaying
        title="t"
        artist="a"
        autoExtractColor={false}
        vibrantColor="rgba(1, 2, 3, 0.9)"
      />,
    );

    expect(container.querySelector("[data-genie-glow]")).toHaveStyle({
      background: "rgba(1, 2, 3, 0.9)",
      filter: "blur(8px)",
    });
  });
});
