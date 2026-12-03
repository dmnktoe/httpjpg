import { render, screen } from "@testing-library/react";

import { BuddyList } from "./buddy-list";

describe("BuddyList", () => {
  it("shows the buddy online with the game and its play time", () => {
    const { container } = render(
      <BuddyList
        name="Domenik"
        avatarSrc="/avatar.png"
        status="online"
        activity={{ text: "Playing Elden Ring", icon: "/icon.png", meta: "1h 2m" }}
      />,
    );

    expect(screen.getByText("Domenik")).toBeInTheDocument();
    expect(screen.getByText("1/1")).toBeInTheDocument();
    const gem = container.querySelector("[data-buddy-gem]");
    expect(gem).toHaveAttribute("data-status", "online");
    expect(gem?.textContent).toBe("Available");
    expect(container.querySelector("[data-buddy-activity]")?.textContent).toBe(
      "Playing Elden Ring· 1h 2m",
    );
  });

  it("shows a custom status, or the status itself without one", () => {
    const { container, rerender } = render(
      <BuddyList name="D" status="dnd" message="🎧 deep work" />,
    );
    expect(screen.getByText("🎧 deep work")).toBeInTheDocument();
    expect(container.querySelector("[data-buddy-gem]")?.textContent).toBe("Busy");

    rerender(<BuddyList name="Domenik" status="offline" />);
    expect(screen.getByText("0/1")).toBeInTheDocument();
    expect(screen.getAllByText("Offline")).toHaveLength(2);
    expect(screen.getByText("D")).toBeInTheDocument();
  });
});
