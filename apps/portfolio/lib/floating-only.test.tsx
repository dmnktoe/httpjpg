import { render, screen } from "@testing-library/react";

import { floatingOnly } from "./floating-only";

function stubViewport(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches, addEventListener: () => {}, removeEventListener: () => {} })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("floatingOnly", () => {
  it("loads nothing below its width", () => {
    stubViewport(false);
    const load = vi.fn(async () => ({ label }: { label: string }) => <p>{label}</p>);
    const Widget = floatingOnly("(min-width: 64rem)", load, "Widget");

    const { container } = render(<Widget label="jukebox" />);

    expect(container).toBeEmptyDOMElement();
    expect(load).not.toHaveBeenCalled();
  });

  it("loads the widget and hands it its props from its width up", async () => {
    stubViewport(true);
    const load = vi.fn(async () => ({ label }: { label: string }) => <p>{label}</p>);
    const Widget = floatingOnly("(min-width: 64rem)", load, "Widget");

    render(<Widget label="jukebox" />);

    expect(await screen.findByText("jukebox")).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("carries its name for the dev tools", () => {
    const Widget = floatingOnly("(min-width: 64rem)", async () => () => null, "LazyJukebox");

    expect(Widget.displayName).toBe("LazyJukebox");
  });
});
