import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

import { type CrateRecord, RecordCrate } from "./record-crate";

function record(title: string, overrides: Partial<CrateRecord> = {}): CrateRecord {
  return {
    title,
    artist: "DJ Shadow",
    meta: "1996 · Vinyl LP",
    cover: `/covers/${title}.webp`,
    href: `https://www.discogs.com/release/${title}`,
    ...overrides,
  };
}

const RECORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight"].map((title) =>
  record(title),
);

function Crate() {
  const [index, setIndex] = useState(0);
  return <RecordCrate records={RECORDS} index={index} onIndexChange={setIndex} />;
}

describe("RecordCrate", () => {
  it("stands the current record in front and lets the next few peek out behind it", () => {
    const { container } = render(
      <RecordCrate records={RECORDS} index={1} onIndexChange={() => {}} />,
    );

    const front = screen.getByRole("link", { name: "two by DJ Shadow on Discogs" });
    expect(front).toHaveAttribute("href", "https://www.discogs.com/release/two");
    expect(front).toHaveAttribute("target", "_blank");
    expect(front).toHaveAttribute("data-place", "front");
    expect(front.querySelector("[data-record-crate-disc]")).not.toBeNull();

    const places = [...container.querySelectorAll("[data-record-crate-sleeve]")].map((sleeve) =>
      sleeve.getAttribute("data-place"),
    );
    expect(places).toEqual(["gone", "front", "back", "back", "back", "back", "back", "gone"]);
    expect(screen.getByRole("button", { name: "Flip to three by DJ Shadow" })).toHaveStyle({
      "--depth": "1",
    });
    const leans = [...container.querySelectorAll<HTMLElement>("[data-record-crate-sleeve]")].map(
      (sleeve) => sleeve.style.getPropertyValue("--lean"),
    );
    expect(new Set(leans).size).toBeGreaterThan(4);
    expect(container.querySelector("[data-record-crate-back]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByText("two")).toBeInTheDocument();
    expect(screen.getByText("DJ Shadow · 1996 · Vinyl LP")).toBeInTheDocument();
    expect(container.querySelector("[data-record-crate-count]")).toHaveTextContent("2/8");
  });

  it("keeps records that left the stack out of reach", () => {
    const { container } = render(
      <RecordCrate records={RECORDS} index={1} onIndexChange={() => {}} />,
    );

    const gone = container.querySelector('[aria-label="Flip to one by DJ Shadow"]');
    expect(gone).toHaveAttribute("aria-hidden", "true");
    expect(gone).toHaveAttribute("tabindex", "-1");
  });

  it("flips to a record behind, by the arrows and by the keyboard", () => {
    const onIndexChange = vi.fn();
    render(<RecordCrate records={RECORDS} index={0} onIndexChange={onIndexChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Flip to four by DJ Shadow" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(3);

    expect(screen.getByRole("button", { name: "Previous record" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next record" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    fireEvent.keyDown(screen.getByRole("group", { name: "New additions" }), { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    fireEvent.keyDown(screen.getByRole("group", { name: "New additions" }), { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenCalledTimes(3);
  });

  it("keeps the focus on the front sleeve, so the arrow keys go on flipping", () => {
    render(<Crate />);

    screen.getByRole("link", { name: "one by DJ Shadow on Discogs" }).focus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(screen.getByRole("link", { name: "two by DJ Shadow on Discogs" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(screen.getByRole("link", { name: "three by DJ Shadow on Discogs" })).toHaveFocus();

    const behind = screen.getByRole("button", { name: "Flip to five by DJ Shadow" });
    behind.focus();
    fireEvent.click(behind);
    expect(screen.getByRole("link", { name: "five by DJ Shadow on Discogs" })).toHaveFocus();
  });

  it("leaves the focus on the card's arrows", () => {
    render(<Crate />);
    const next = screen.getByRole("button", { name: "Next record" });

    next.focus();
    fireEvent.click(next);

    expect(next).toHaveFocus();
  });

  it("steps once per scroll gesture", () => {
    const onIndexChange = vi.fn();
    render(<RecordCrate records={RECORDS} index={2} onIndexChange={onIndexChange} />);
    const stage = screen.getByRole("group", { name: "New additions" });

    fireEvent.wheel(stage, { deltaY: 20 });
    expect(onIndexChange).not.toHaveBeenCalled();
    fireEvent.wheel(stage, { deltaY: 30 });
    expect(onIndexChange).toHaveBeenCalledWith(3);
    fireEvent.wheel(stage, { deltaY: -80 });
    expect(onIndexChange).toHaveBeenCalledTimes(1);
  });

  it("draws a plain sleeve for a record without a cover", () => {
    render(
      <RecordCrate
        records={[record("Blank", { cover: null })]}
        index={0}
        onIndexChange={() => {}}
      />,
    );

    const front = screen.getByRole("link", { name: "Blank by DJ Shadow on Discogs" });
    expect(front.querySelector("img")).toBeNull();
    expect(front).toHaveTextContent("Blank");
    expect(screen.queryByRole("button", { name: "Next record" })).not.toBeInTheDocument();
  });

  it("says when it is still digging and when the crate is empty", () => {
    const { rerender } = render(
      <RecordCrate records={[]} index={0} onIndexChange={() => {}} loading />,
    );
    expect(screen.getByText("Digging…")).toBeInTheDocument();

    rerender(<RecordCrate records={[]} index={0} onIndexChange={() => {}} />);
    expect(screen.getByText("The crate is empty.")).toBeInTheDocument();
  });
});
