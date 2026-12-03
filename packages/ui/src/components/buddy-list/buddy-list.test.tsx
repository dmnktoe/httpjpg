import { fireEvent, render, screen } from "@testing-library/react";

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
    expect(screen.getByText("1 of 1 online")).toBeInTheDocument();
    const gem = container.querySelector("[data-buddy-gem]");
    expect(gem).toHaveAttribute("data-status", "online");
    expect(gem?.textContent).toBe("Online");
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
    expect(screen.getByText("0 of 1 online")).toBeInTheDocument();
    expect(screen.getAllByText("Offline")).toHaveLength(2);
    expect(screen.getByText("D")).toBeInTheDocument();
  });

  it("shakes the window on a buzz and sends nothing", () => {
    const { container } = render(<BuddyList name="Domenik" status="online" />);
    const list = container.querySelector("[data-buddy-list]");

    fireEvent.click(screen.getByRole("button", { name: "⚡ Buzz!" }));

    expect(list).toHaveAttribute("data-shaking");
    expect(screen.getByRole("status")).toHaveTextContent("You sent Domenik a buzz!");
  });

  it("draws the title buttons only for their handlers", () => {
    const onMinimize = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(<BuddyList name="D" status="online" />);
    expect(screen.queryByRole("button", { name: "Close the messenger" })).toBeNull();

    rerender(<BuddyList name="D" status="online" onMinimize={onMinimize} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Minimize the messenger" }));
    fireEvent.click(screen.getByRole("button", { name: "Close the messenger" }));

    expect(onMinimize).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
