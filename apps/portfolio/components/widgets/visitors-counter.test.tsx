import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, vi } from "vitest";

import { VisitorsCounter } from "./visitors-counter";

function mockFetch(payload: unknown, ok = true) {
  const fetchMock = vi.fn().mockResolvedValue({ ok, json: async () => payload });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("VisitorsCounter", () => {
  it("counts every visitor in seven odometer digits, and who is online", async () => {
    const fetchMock = mockFetch({ visitors: 13370, pageviews: 42000, online: 3 });

    const { container } = render(<VisitorsCounter />);

    await waitFor(() => expect(screen.getByText("13370 visitors so far")).toBeInTheDocument());
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/visitors");
    const digits = Array.from(container.querySelectorAll("[data-visitors-counter] > span"));
    expect(digits.map((digit) => digit.textContent).join("")).toBe("0013370");
    expect(screen.getByText("3 online")).toBeInTheDocument();
  });

  it("leaves out who is online when nobody is, or Umami did not say", async () => {
    mockFetch({ visitors: 5, pageviews: 9, online: null });

    render(<VisitorsCounter />);

    await waitFor(() => expect(screen.getByText("5 visitors so far")).toBeInTheDocument());
    expect(screen.queryByText(/online/)).toBeNull();
  });

  it("shows nothing when the count does not arrive", async () => {
    const fetchMock = mockFetch({ error: "not_configured" }, false);

    const { container } = render(<VisitorsCounter />);

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });
});
