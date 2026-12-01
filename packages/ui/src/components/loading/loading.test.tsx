import { render, screen } from "@testing-library/react";

import { Loading } from "./loading";

describe("Loading", () => {
  it("announces a polite loading state", () => {
    render(<Loading />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(screen.getByText("Loading...").closest("[aria-live='polite']")).not.toBeNull();
  });

  it("hides the decorative throbber from assistive tech", () => {
    const { container } = render(<Loading />);
    expect(container.querySelector("[data-throbber]")).toHaveAttribute("aria-hidden", "true");
  });
});
