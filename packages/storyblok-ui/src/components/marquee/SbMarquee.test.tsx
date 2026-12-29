import { render, screen } from "@testing-library/react";

import { SbMarquee } from "./SbMarquee";

describe("SbMarquee", () => {
  it("returns null without text", () => {
    const { container } = render(<SbMarquee blok={{ _uid: "1", component: "marquee" } as never} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the marquee text", () => {
    render(<SbMarquee blok={{ _uid: "2", component: "marquee", text: "Scrolling" } as never} />);
    expect(screen.getAllByText("Scrolling").length).toBeGreaterThan(0);
  });

  it("adds the pause to the speed when both arrive as strings", () => {
    const { container } = render(
      <SbMarquee
        blok={
          {
            _uid: "3",
            component: "marquee",
            text: "Scrolling",
            speed: "20",
            pauseDuration: "2",
            iosStyle: true,
          } as never
        }
      />,
    );
    expect(container.querySelector('[style*="animation"]')?.getAttribute("style")).toContain(
      " 22s ",
    );
  });
});
