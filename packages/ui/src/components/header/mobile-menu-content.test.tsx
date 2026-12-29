import { fireEvent, render, screen, within } from "@testing-library/react";

const mounted = vi.hoisted(() => ({ current: true }));

vi.mock("../../lib/use-has-mounted", () => ({
  useHasMounted: () => mounted.current,
}));

import type { NavItem, WorkItem } from "./header";
import { MobileMenuContent } from "./mobile-menu-content";

const nav: NavItem[] = [
  { name: "home", href: "/" },
  { name: "about", href: "/about" },
];

function makeWork(count: number, prefix: string): WorkItem[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i}`,
    slug: `${prefix}-${i}`,
    title: `${prefix} title ${i}`,
    isDraft: false,
    isExternal: false,
  }));
}

function renderMenu(props: Partial<React.ComponentProps<typeof MobileMenuContent>> = {}) {
  const setIsOpen = vi.fn();
  const utils = render(
    <MobileMenuContent isOpen setIsOpen={setIsOpen} nav={nav} work={[]} {...props} />,
  );
  return { ...utils, setIsOpen };
}

describe("MobileMenuContent", () => {
  beforeEach(() => {
    mounted.current = true;
  });

  it("renders nothing before the portal can mount", () => {
    mounted.current = false;
    const { container } = renderMenu();
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the nav links with the same inline ribbon as the desktop header", () => {
    renderMenu();
    expect(screen.getByRole("link", { name: /^HOME$/ })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /^ABOUT$/ })).toHaveAttribute("href", "/about");
  });

  it("renders one recent-work section header", () => {
    renderMenu();
    expect(screen.getAllByText(/⇝ᵣₑcꫀₙₜ/)).toHaveLength(1);
    expect(screen.getByText(/⇝ᵣₑcꫀₙₜ W0𝓇𝓀/)).toBeInTheDocument();
  });

  it("renders every work item without applying a cap", () => {
    renderMenu({ work: makeWork(25, "p") });

    expect(screen.getByText(/p title 0/)).toBeInTheDocument();
    expect(screen.getByText(/p title 24/)).toBeInTheDocument();
  });

  it("shows an empty-state placeholder when there is no work", () => {
    renderMenu();
    expect(screen.getByText(/coming soon/)).toBeInTheDocument();
  });

  it("closes the menu when a nav link is clicked", () => {
    const { setIsOpen } = renderMenu();
    fireEvent.click(screen.getByRole("link", { name: /^HOME$/ }));
    expect(setIsOpen).toHaveBeenCalledWith(false);
  });

  it("closes the menu when a work item is clicked", () => {
    const { setIsOpen } = renderMenu({ work: makeWork(1, "p") });
    fireEvent.click(screen.getByRole("link", { name: /p title 0/ }));
    expect(setIsOpen).toHaveBeenCalledWith(false);
  });

  it("closes the menu when the ascii backdrop is pressed but not the panel", () => {
    const { setIsOpen } = renderMenu();

    fireEvent.mouseDown(screen.getByRole("dialog"));
    expect(setIsOpen).not.toHaveBeenCalled();

    fireEvent.mouseDown(screen.getByTestId("mobile-menu-backdrop").parentElement as HTMLElement);
    expect(setIsOpen).toHaveBeenCalledWith(false);
  });

  it("moves keyboard focus into the menu when opened", () => {
    renderMenu();
    expect(screen.getByRole("link", { name: /^HOME$/ })).toHaveFocus();
  });

  it("does not attach a pulse delay to each backdrop glyph", () => {
    renderMenu();
    const glyphs = screen.getByTestId("mobile-menu-backdrop").querySelectorAll("span");
    expect(glyphs.length).toBeGreaterThan(0);
    expect([...glyphs].every((node) => !node.hasAttribute("style"))).toBe(true);
  });

  it("exposes the panel as a modal dialog", () => {
    renderMenu();
    expect(screen.getByRole("dialog", { name: "Navigation" })).toHaveAttribute(
      "aria-modal",
      "true",
    );
  });

  it("closes the menu when Escape is pressed", () => {
    const { setIsOpen } = renderMenu();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(setIsOpen).toHaveBeenCalledWith(false);
  });

  it("ignores keys that are not Tab or Escape", () => {
    const { setIsOpen } = renderMenu();
    const focused = document.activeElement;
    fireEvent.keyDown(document, { key: "a" });
    expect(setIsOpen).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(focused);
  });

  it("keeps Tab on the panel when the menu has no focusable items", () => {
    renderMenu({ nav: [] });
    const panel = screen.getByRole("dialog", { name: "Navigation" });
    fireEvent.keyDown(document, { key: "Tab" });
    expect(panel).toHaveFocus();
  });

  it("does not handle Escape while closed", () => {
    const { setIsOpen } = renderMenu({ isOpen: false });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(setIsOpen).not.toHaveBeenCalled();
  });

  it("recaptures focus into the menu when Tab is pressed from outside", () => {
    renderMenu();
    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    expect(outside).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab" });
    expect(screen.getByRole("link", { name: /^HOME$/ })).toHaveFocus();

    outside.remove();
  });

  it("wraps focus to the last item on Shift+Tab from the first", () => {
    renderMenu();
    screen.getByRole("link", { name: /^HOME$/ }).focus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(screen.getByRole("link", { name: /^ABOUT$/ })).toHaveFocus();
  });

  it("wraps focus to the first item on Tab from the last", () => {
    renderMenu();
    screen.getByRole("link", { name: /^ABOUT$/ }).focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(screen.getByRole("link", { name: /^HOME$/ })).toHaveFocus();
  });

  it("renders draft work items with a [DRAFT] prefix and year", () => {
    const work: WorkItem[] = [
      {
        id: "draft-1",
        slug: "draft-1",
        title: "wip piece",
        isDraft: true,
        isExternal: false,
        date: "2024-03-01",
      },
    ];
    renderMenu({ work });
    const draftLink = screen.getByRole("link", { name: /draft.*2024.*wip piece/i });
    expect(draftLink).toBeInTheDocument();
    expect(within(draftLink).getByText(/2024/)).toBeInTheDocument();
  });
});
