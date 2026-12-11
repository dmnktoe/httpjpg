vi.mock("@httpjpg/consent", () => ({
  CookieBanner: () => <div data-testid="cookie-banner" />,
}));

import { render, screen, waitFor } from "@testing-library/react";

import { ConsentProvider } from "./consent-provider";

describe("ConsentProvider", () => {
  it("renders the cookie banner in a top-level window", async () => {
    render(<ConsentProvider />);

    expect(await screen.findByTestId("cookie-banner")).toBeInTheDocument();
  });

  it("stays hidden while embedded in an iframe", async () => {
    const top = {} as Window;
    vi.spyOn(window, "top", "get").mockReturnValue(top);

    render(<ConsentProvider />);

    await waitFor(() => {
      expect(screen.queryByTestId("cookie-banner")).not.toBeInTheDocument();
    });
  });
});
