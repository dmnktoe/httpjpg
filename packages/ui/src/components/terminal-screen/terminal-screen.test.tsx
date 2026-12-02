import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

import { type TerminalLine, TerminalScreen } from "./terminal-screen";

const LINES: TerminalLine[] = [
  { id: "1", content: "Last login", tone: "dim" },
  { id: "2", content: "bash: x: command not found", tone: "error" },
];

function Harness({
  onSubmit,
  busy = false,
}: {
  onSubmit: (value: string) => void;
  busy?: boolean;
}) {
  const [value, setValue] = useState("");
  return (
    <TerminalScreen
      lines={LINES}
      prompt="$ "
      value={value}
      onValueChange={setValue}
      onSubmit={onSubmit}
      busy={busy}
    />
  );
}

describe("TerminalScreen", () => {
  it("shows its lines with their tones as a live log", () => {
    render(<Harness onSubmit={() => {}} />);

    expect(screen.getByRole("log")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText("Last login")).toHaveAttribute("data-tone", "dim");
    expect(screen.getByText("bash: x: command not found")).toHaveAttribute("data-tone", "error");
  });

  it("submits what was typed with enter", () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox", { name: "Command" });

    fireEvent.change(input, { target: { value: "ls" } });
    fireEvent.submit(input);

    expect(onSubmit).toHaveBeenCalledWith("ls");
  });

  it("draws the typed text with a block cursor at the caret", () => {
    const { container } = render(<Harness onSubmit={() => {}} />);
    const input = screen.getByRole("textbox", { name: "Command" });

    fireEvent.change(input, { target: { value: "help" } });
    fireEvent.focus(input);
    const cursor = container.querySelector("[data-terminal-cursor]");

    expect(cursor?.textContent).toBe(" ");
    expect(cursor).toHaveAttribute("data-focused");
    expect(cursor?.parentElement?.textContent).toBe("help ");
  });

  it("holds the prompt while a command runs", () => {
    const onSubmit = vi.fn();
    const { container } = render(<Harness onSubmit={onSubmit} busy />);

    fireEvent.submit(screen.getByRole("textbox", { name: "Command" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(container.querySelector("[data-terminal-prompt]")).toHaveAttribute("data-busy");
  });
});
