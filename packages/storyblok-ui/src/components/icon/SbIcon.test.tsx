import { render, screen } from "@testing-library/react";

import { SbIcon } from "./SbIcon";

describe("SbIcon", () => {
  it("returns null without an icon name", () => {
    const { container } = render(<SbIcon blok={{ _uid: "1", component: "icon" } as never} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders an accessible label when provided", () => {
    render(
      <SbIcon
        blok={{ _uid: "2", component: "icon", name: "arrow-right", label: "Next" } as never}
      />,
    );
    expect(screen.getByRole("img", { name: "Next" })).toBeInTheDocument();
  });

  it("hides an icon without a label from screen readers", () => {
    render(<SbIcon blok={{ _uid: "3", component: "icon", name: "arrow-right" } as never} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
