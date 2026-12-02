import { fireEvent, render, screen } from "@testing-library/react";

import { SystemWindow } from "./system-window";

describe("SystemWindow", () => {
  it("names its lights after the window and runs their actions", () => {
    const onClose = vi.fn();
    const onMinimize = vi.fn();
    const onZoom = vi.fn();
    render(
      <SystemWindow
        label="terminal"
        title="guest — bash"
        onClose={onClose}
        onMinimize={onMinimize}
        onZoom={onZoom}
      >
        <p>body</p>
      </SystemWindow>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Close the terminal window" }));
    fireEvent.click(screen.getByRole("button", { name: "Minimize the terminal window" }));
    fireEvent.click(screen.getByRole("button", { name: "Enlarge the terminal window" }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(onMinimize).toHaveBeenCalledOnce();
    expect(onZoom).toHaveBeenCalledOnce();
    expect(screen.getByText("guest — bash")).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("says a zoomed window shrinks and draws lights without actions as decoration", () => {
    const { container } = render(
      <SystemWindow label="buddy" onZoom={() => {}} zoomed>
        <p>body</p>
      </SystemWindow>,
    );

    expect(screen.getByRole("button", { name: "Shrink the buddy window" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(container.querySelectorAll("[data-traffic-light]")).toHaveLength(3);
    expect(screen.getByText("buddy")).toBeInTheDocument();
  });
});
