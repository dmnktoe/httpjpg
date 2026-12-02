import { fireEvent, render, screen } from "@testing-library/react";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn(() => "/") }));
vi.mock("next/navigation", () => ({ usePathname }));

vi.mock("@httpjpg/analytics", () => ({
  trackNavClick: vi.fn(),
}));

vi.mock("@httpjpg/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@httpjpg/ui")>();
  return {
    ...actual,
    Header: ({
      variant,
      onNavClick,
    }: {
      variant?: string;
      onNavClick?: (payload: {
        label: string;
        href: string;
        source: "desktop" | "mobile";
        kind: "menu" | "work" | "home" | "music";
      }) => void;
    }) => (
      <button
        type="button"
        data-variant={variant}
        onClick={() =>
          onNavClick?.({
            label: "work",
            href: "/work",
            source: "desktop",
            kind: "menu",
          })
        }
      >
        nav
      </button>
    ),
  };
});

import { trackNavClick } from "@httpjpg/analytics";

import { TrackedHeader } from "./tracked-header";

describe("TrackedHeader", () => {
  it("fans nav clicks into trackNavClick", () => {
    render(<TrackedHeader nav={[{ name: "work", href: "/work" }]} />);

    fireEvent.click(screen.getByRole("button", { name: "nav" }));

    expect(trackNavClick).toHaveBeenCalledWith({
      label: "work",
      href: "/work",
      source: "desktop",
      kind: "menu",
    });
  });

  it("slims down on the feed and its posts, so the posts start higher", () => {
    usePathname.mockReturnValue("/feed");
    const { rerender } = render(<TrackedHeader nav={[]} />);
    expect(screen.getByRole("button", { name: "nav" })).toHaveAttribute("data-variant", "slim");

    usePathname.mockReturnValue("/feed/harbour");
    rerender(<TrackedHeader nav={[]} />);
    expect(screen.getByRole("button", { name: "nav" })).toHaveAttribute("data-variant", "slim");

    usePathname.mockReturnValue("/feedback");
    rerender(<TrackedHeader nav={[]} />);
    expect(screen.getByRole("button", { name: "nav" })).toHaveAttribute("data-variant", "full");
  });
});
