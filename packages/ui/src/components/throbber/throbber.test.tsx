import { render, screen } from "@testing-library/react";

import { Throbber } from "./throbber";

describe("Throbber", () => {
  it("is decoration without a label", () => {
    const { container } = render(<Throbber />);

    const throbber = container.querySelector("[data-throbber]");
    expect(throbber).toHaveAttribute("aria-hidden", "true");
    expect(throbber).not.toHaveAttribute("role");
  });

  it("announces itself with a label", () => {
    render(<Throbber label="Loading posts" />);

    expect(screen.getByRole("status", { name: "Loading posts" })).toBeInTheDocument();
  });

  it("masks the Battlelog sprite in the text colour and steps through its frames", () => {
    const { container } = render(<Throbber size="sm" />);

    const className = container.querySelector("[data-throbber]")?.className ?? "";
    expect(className).toContain("jpg-bg_currentColor");
    expect(className).toContain("jpg-w_1rem");
    expect(className).toContain("jpg-msk-s_1500%_100%");
  });
});
