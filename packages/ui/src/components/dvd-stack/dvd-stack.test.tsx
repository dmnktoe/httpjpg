import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

import { type DvdFilm, DvdStack } from "./dvd-stack";

function film(title: string, overrides: Partial<DvdFilm> = {}): DvdFilm {
  return {
    title,
    year: "2023",
    rating: 4,
    watched: "2 Dec",
    poster: `/posters/${title}.webp`,
    href: `https://letterboxd.com/film/${title}/`,
    ...overrides,
  };
}

const FILMS = ["one", "two", "three", "four"].map((title) => film(title));

function Store() {
  const [index, setIndex] = useState(0);
  return <DvdStack films={FILMS} index={index} onIndexChange={setIndex} />;
}

describe("DvdStack", () => {
  it("keeps the focus on the case in hand, so the arrow keys go on stepping", () => {
    render(<Store />);

    screen.getByRole("link", { name: "one (2023) on Letterboxd" }).focus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("link", { name: "two (2023) on Letterboxd" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("link", { name: "three (2023) on Letterboxd" })).toHaveFocus();
  });

  it("leaves the focus on a spine that takes its film out", () => {
    render(<Store />);
    const spine = screen.getByRole("button", { name: "Take out three (2023)" });

    spine.focus();
    fireEvent.click(spine);

    expect(spine).toHaveFocus();
  });

  it("stands the film in hand on the shelf as a case that opens Letterboxd", () => {
    const { container } = render(<DvdStack films={FILMS} index={1} onIndexChange={() => {}} />);

    const dvdCase = screen.getByRole("link", { name: "two (2023) on Letterboxd" });
    expect(dvdCase).toHaveAttribute("href", "https://letterboxd.com/film/two/");
    expect(dvdCase).toHaveAttribute("target", "_blank");
    expect(dvdCase.querySelector("[data-dvd-cover] img")).toHaveAttribute(
      "src",
      "/posters/two.webp",
    );
    expect(dvdCase.querySelector("[data-dvd-tray] [data-dvd-disc]")).not.toBeNull();
    expect(dvdCase.querySelector("[data-dvd-tray]")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("2023 · ★★★★ · seen 2 Dec")).toBeInTheDocument();
    expect(container.querySelector("[data-dvd-slip] [data-dvd-barcode]")).not.toBeNull();
    expect(container.querySelector("[data-dvd-stack-count]")).toHaveTextContent("2/4");
  });

  it("lays every film in the pile and marks the one taken out", () => {
    render(<DvdStack films={FILMS} index={1} onIndexChange={() => {}} />);

    const spines = screen.getAllByRole("button", { name: /^Take out/ });
    expect(spines).toHaveLength(4);
    expect(spines[1]).toHaveAttribute("aria-pressed", "true");
    expect(spines[0]).toHaveAttribute("aria-pressed", "false");
    expect(spines[0]).toHaveTextContent("one");
    expect(spines[0].style.getPropertyValue("--spine-art")).toBe('url("/posters/one.webp")');
  });

  it("takes out a film from the pile, by the arrows and by the keyboard", () => {
    const onIndexChange = vi.fn();
    render(<DvdStack films={FILMS} index={0} onIndexChange={onIndexChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Take out three (2023)" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    expect(screen.getByRole("button", { name: "Previous film" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next film" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    fireEvent.keyDown(screen.getByRole("group", { name: "Latest films" }), { key: "ArrowDown" });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    fireEvent.keyDown(screen.getByRole("group", { name: "Latest films" }), { key: "ArrowUp" });
    expect(onIndexChange).toHaveBeenCalledTimes(3);
  });

  it("steps once per scroll gesture", () => {
    const onIndexChange = vi.fn();
    render(<DvdStack films={FILMS} index={1} onIndexChange={onIndexChange} />);
    const stage = screen.getByRole("group", { name: "Latest films" });

    fireEvent.wheel(stage, { deltaY: 20 });
    expect(onIndexChange).not.toHaveBeenCalled();
    fireEvent.wheel(stage, { deltaY: 30 });
    expect(onIndexChange).toHaveBeenCalledWith(2);
    fireEvent.wheel(stage, { deltaY: -80 });
    expect(onIndexChange).toHaveBeenCalledTimes(1);
  });

  it("shows likes, rewatches and half stars, and a plain case without a poster", () => {
    render(
      <DvdStack
        films={[
          film("Untitled", {
            year: null,
            rating: 3.5,
            liked: true,
            rewatch: true,
            watched: null,
            poster: null,
          }),
        ]}
        index={0}
        onIndexChange={() => {}}
      />,
    );

    const dvdCase = screen.getByRole("link", { name: "Untitled on Letterboxd" });
    expect(dvdCase.querySelector("img")).toBeNull();
    expect(dvdCase).toHaveTextContent("Untitled");
    expect(screen.getByText("★★★½ ♥ ↻")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Take out Untitled" })).not.toHaveAttribute(
      "data-art",
    );
    expect(screen.queryByRole("button", { name: "Next film" })).not.toBeInTheDocument();
  });

  it("says when it is still rewinding and when nothing was watched", () => {
    const { rerender } = render(<DvdStack films={[]} index={0} onIndexChange={() => {}} loading />);
    expect(screen.getByText("Rewinding…")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();

    rerender(<DvdStack films={[]} index={0} onIndexChange={() => {}} />);
    expect(screen.getByText("Nothing watched yet.")).toBeInTheDocument();
  });
});
