import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";

const { trackOutboundClick } = vi.hoisted(() => ({ trackOutboundClick: vi.fn() }));
vi.mock("@httpjpg/analytics", () => ({ trackOutboundClick }));

import { WakatimeStatus } from "./wakatime-status";

const WEEK = {
  totalSeconds: 87180,
  topLanguage: "TypeScript",
  profileUrl: "https://wakatime.com/@dmnktoe",
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("WakatimeStatus", () => {
  it("shows the week's coding time and top language, linked to the profile", () => {
    render(<WakatimeStatus week={WEEK} loaded />);

    expect(screen.getByText("wakatime:")).toBeInTheDocument();
    expect(screen.getByLabelText("24h 13m coded in the last 7 days")).toHaveTextContent("24h 13m");
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://wakatime.com/@dmnktoe");

    link.click();
    expect(trackOutboundClick).toHaveBeenCalledWith({
      destination: "wakatime",
      href: "https://wakatime.com/@dmnktoe",
      label: "24h 13m",
    });
  });

  it("is no link without a profile, and leaves the language out when there is none", () => {
    render(<WakatimeStatus week={{ ...WEEK, topLanguage: null, profileUrl: null }} loaded />);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("TypeScript")).toBeNull();
  });

  it("holds its place while loading and goes away without data", () => {
    const { container, rerender } = render(<WakatimeStatus week={null} loaded={false} />);
    expect(container).not.toBeEmptyDOMElement();

    rerender(<WakatimeStatus week={null} loaded />);
    expect(container).toBeEmptyDOMElement();
  });
});
