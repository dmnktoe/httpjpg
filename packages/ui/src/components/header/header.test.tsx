import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

const mockPathname = vi.fn<() => string>(() => "/");
vi.mock("next/navigation", () => ({ usePathname: () => mockPathname() }));

import { Header, type NavItem } from "./header";

const NAV: NavItem[] = [
  { name: "work", href: "/work" },
  { name: "about", href: "/about" },
];

interface MediaQueryStub {
  matches: boolean;
  media: string;
  listeners: Set<(event: MediaQueryListEvent) => void>;
  addEventListener: (type: string, listener: (event: MediaQueryListEvent) => void) => void;
  removeEventListener: (type: string, listener: (event: MediaQueryListEvent) => void) => void;
}

let mediaQuery: MediaQueryStub;
let scrollTo: ReturnType<typeof vi.fn>;

beforeEach(() => {
  mockPathname.mockReturnValue("/");
  scrollTo = vi.fn();
  vi.stubGlobal("scrollTo", scrollTo);
  vi.stubGlobal("scrollY", 0);
  mediaQuery = {
    matches: false,
    media: "(min-width: 1024px)",
    listeners: new Set(),
    addEventListener: (_type, listener) => mediaQuery.listeners.add(listener),
    removeEventListener: (_type, listener) => mediaQuery.listeners.delete(listener),
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => mediaQuery),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.removeAttribute("style");
});

function openMenu() {
  fireEvent.click(screen.getByLabelText("Open menu"));
}

describe("Header", () => {
  it("renders the nav items and the site link", () => {
    render(<Header nav={NAV} />);

    expect(screen.getAllByRole("link", { name: "www.httpjpg.com" })[0]).toBeInTheDocument();
    expect(document.querySelectorAll('a[href="/work"]').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('a[href="/about"]').length).toBeGreaterThan(0);
  });

  it("renders extra children below the navigation", () => {
    render(
      <Header nav={NAV}>
        <span data-testid="extra" />
      </Header>,
    );

    expect(screen.getByTestId("extra")).toBeInTheDocument();
  });

  it("keeps the scroll veil outside the sticky header", () => {
    render(<Header nav={NAV} />);

    const veil = screen.getByTestId("header-scroll-veil");
    expect(veil.closest("header")).toBeNull();
  });

  it("omits the scroll veil when asked to", () => {
    render(<Header nav={NAV} showScrollVeil={false} />);

    expect(screen.queryByTestId("header-scroll-veil")).not.toBeInTheDocument();
  });

  it("starts with the mobile menu closed", () => {
    render(<Header nav={NAV} />);

    expect(screen.getByLabelText("Open menu")).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("opens the mobile menu and pins the body so iOS cannot pan the page", () => {
    vi.stubGlobal("scrollY", 240);
    render(<Header nav={NAV} />);

    openMenu();

    expect(screen.getByLabelText("Close menu")).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.position).toBe("fixed");
    expect(document.body.style.top).toBe("-240px");
  });

  it("pins the header to the viewport while the menu is open so the close button stays on screen", () => {
    vi.stubGlobal("scrollY", 240);
    render(<Header nav={NAV} />);

    const header = screen.getByRole("banner");
    expect(header.className).toContain("jpg-pos_sticky");

    openMenu();

    expect(header.className).toContain("jpg-pos_fixed");
    expect(header.className).not.toContain("jpg-pos_sticky");
    expect(screen.getByLabelText("Close menu")).toBeVisible();
  });

  it("leaves a spacer in flow while the header is pinned so scroll restore stays put", () => {
    const rect = {
      height: 88,
      width: 320,
      top: 0,
      left: 0,
      bottom: 88,
      right: 320,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect;
    const measure = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(rect);

    render(<Header nav={NAV} />);
    openMenu();

    const header = screen.getByRole("banner");
    const spacer = header.previousElementSibling;
    expect(spacer).toHaveAttribute("aria-hidden", "true");
    expect(spacer).toHaveStyle({ height: "88px" });
    measure.mockRestore();
  });

  it("closes the mobile menu again on a second press and restores the scroll offset", () => {
    vi.stubGlobal("scrollY", 240);
    render(<Header nav={NAV} />);

    openMenu();
    fireEvent.click(screen.getByLabelText("Close menu"));

    expect(screen.getByLabelText("Open menu")).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.body.style.position).toBe("");
    expect(document.body.style.top).toBe("");
    expect(scrollTo).toHaveBeenCalledWith(0, 240);
  });

  it("closes the mobile menu when the route changes", () => {
    const { rerender } = render(<Header nav={NAV} />);
    openMenu();

    mockPathname.mockReturnValue("/work");
    rerender(<Header nav={NAV} />);

    expect(screen.getByLabelText("Open menu")).toBeInTheDocument();
  });

  it("closes the mobile menu when the viewport grows past the desktop breakpoint", () => {
    render(<Header nav={NAV} />);
    openMenu();

    act(() => {
      for (const listener of mediaQuery.listeners) {
        listener({ matches: true } as MediaQueryListEvent);
      }
    });

    expect(screen.getByLabelText("Open menu")).toBeInTheDocument();
  });

  it("keeps the mobile menu open while the viewport stays narrow", () => {
    render(<Header nav={NAV} />);
    openMenu();

    act(() => {
      for (const listener of mediaQuery.listeners) {
        listener({ matches: false } as MediaQueryListEvent);
      }
    });

    expect(screen.getByLabelText("Close menu")).toBeInTheDocument();
  });

  it("detaches its media query listener on unmount", () => {
    const { unmount } = render(<Header nav={NAV} />);
    expect(mediaQuery.listeners.size).toBe(1);

    unmount();

    expect(mediaQuery.listeners.size).toBe(0);
  });

  it("restores body scroll on unmount", () => {
    const { unmount } = render(<Header nav={NAV} />);
    openMenu();

    unmount();

    expect(document.documentElement.style.overflow).toBe("");
    expect(document.body.style.position).toBe("");
  });

  it("passes the work lists down to the navigation", () => {
    render(
      <Header
        nav={NAV}
        projectsWork={[{ id: "1", slug: "alpha", title: "Alpha" }]}
        websitesWork={[{ id: "2", slug: "beta", title: "Beta" }]}
      />,
    );

    expect(screen.getAllByText("Alpha").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Beta").length).toBeGreaterThan(0);
  });

  it("keeps the desktop nav to one line in its slim variant, without the lists of recent work", () => {
    render(
      <Header
        nav={NAV}
        variant="slim"
        showSearch
        projectsWork={[{ id: "1", slug: "alpha", title: "Alpha" }]}
        websitesWork={[{ id: "2", slug: "beta", title: "Beta" }]}
      />,
    );

    expect(document.querySelector("header")).toHaveAttribute("data-variant", "slim");
    expect(document.querySelector("header")?.className).toMatch(/(^| )jpg-pt_4( |$)/);
    const slim = document.querySelector("[data-nav-slim]");
    expect(slim).toHaveTextContent("⇝HE𝓁𝓁O www.httpjpg.com");
    expect(slim?.querySelector('a[href="/work"]')).toHaveTextContent("WORK");
    expect(slim?.querySelector('button[aria-label="Open search"]')).toBeInTheDocument();
    expect(slim).not.toHaveTextContent("Alpha");
    expect(slim).not.toHaveTextContent("ꫝꪊꫝꪊꪊꪊ");
    expect(document.querySelector("header")).toHaveTextContent("ꫝꪊꫝꪊꪊꪊ ꫝꪻꪻρ &&& ꠹ρᧁ!");
  });

  it("hides the search trigger by default", () => {
    render(<Header nav={NAV} />);

    expect(screen.queryByRole("button", { name: "Open search" })).not.toBeInTheDocument();
  });

  it("renders the search trigger when asked to", () => {
    render(<Header nav={NAV} showSearch />);

    expect(screen.getAllByRole("button", { name: "Open search" }).length).toBeGreaterThan(0);
  });

  it("reports desktop nav clicks through onNavClick", () => {
    const onNavClick = vi.fn();
    render(<Header nav={NAV} onNavClick={onNavClick} />);

    fireEvent.click(screen.getAllByRole("link", { name: "WORK" })[0]!);

    expect(onNavClick).toHaveBeenCalledWith({
      label: "work",
      href: "/work",
      source: "desktop",
      kind: "menu",
    });
  });

  it("reports mobile menu nav clicks through onNavClick", () => {
    const onNavClick = vi.fn();
    render(<Header nav={NAV} onNavClick={onNavClick} />);

    openMenu();
    fireEvent.click(screen.getAllByRole("link", { name: "ABOUT" }).at(-1)!);

    expect(onNavClick).toHaveBeenCalledWith({
      label: "about",
      href: "/about",
      source: "mobile",
      kind: "menu",
    });
  });
});
