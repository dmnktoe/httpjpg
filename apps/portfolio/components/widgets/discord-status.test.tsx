import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { useDockOpener } = vi.hoisted(() => ({
  useDockOpener: vi.fn<(id: string) => (() => void) | undefined>(),
}));
vi.mock("@/components/providers/dock-provider", () => ({ useDockOpener }));

import { DiscordStatus } from "./discord-status";

afterEach(() => {
  cleanup();
  useDockOpener.mockReset();
});

describe("DiscordStatus", () => {
  it("holds a loading line until the first response lands", () => {
    render(<DiscordStatus presence={null} loaded={false} />);

    expect(screen.getByText("loading ...")).toBeInTheDocument();
    expect(screen.queryByText("offline")).not.toBeInTheDocument();
  });

  it("is plain text without a dock window, and a button that opens the buddy list with one", () => {
    const { unmount } = render(<DiscordStatus presence={{ status: "online" }} loaded />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    unmount();

    const open = vi.fn();
    useDockOpener.mockReturnValue(open);
    render(<DiscordStatus presence={{ status: "online" }} loaded />);

    fireEvent.click(screen.getByRole("button", { name: /online/ }));

    expect(useDockOpener).toHaveBeenCalledWith("buddy-list");
    expect(open).toHaveBeenCalledTimes(1);
  });

  it("falls back to offline when the endpoint returned nothing", () => {
    render(<DiscordStatus presence={null} loaded />);

    expect(screen.getByText("offline")).toBeInTheDocument();
  });

  it("shows the current activity with its playtime", () => {
    render(
      <DiscordStatus
        presence={{
          status: "dnd",
          activity: "Bloodborne",
          activityDetails: { playtime: "2h 14m", icon: "https://cdn.test/icon.png" },
        }}
        loaded
      />,
    );

    expect(screen.getByText("dnd")).toBeInTheDocument();
    expect(screen.getByText("Bloodborne")).toBeInTheDocument();
    expect(screen.getByText("2h 14m")).toBeInTheDocument();
    expect(screen.getByRole("presentation")).toHaveAttribute("src", "https://cdn.test/icon.png");
  });

  it("omits the activity fields when nothing is being played", () => {
    render(<DiscordStatus presence={{ status: "idle", activity: null }} loaded />);

    expect(screen.getByText("idle")).toBeInTheDocument();
    expect(screen.queryByRole("presentation")).not.toBeInTheDocument();
  });
});
