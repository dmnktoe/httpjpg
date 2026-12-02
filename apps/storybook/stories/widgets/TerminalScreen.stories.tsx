import { SystemWindow, type TerminalLine, TerminalScreen } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

/**
 * The terminal's screen: dark glass, Monaco, a live log of lines in four tones
 * and a prompt with a block cursor. The portfolio's `TerminalWidget` runs the
 * shell; here it only echoes.
 */
const meta = {
  title: "Widgets/TerminalScreen",
  component: TerminalScreen,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof TerminalScreen>;

export default meta;

const PROMPT = (
  <>
    <span data-tone="accent">guest@httpjpg</span>
    <span data-tone="dim"> ~ $ </span>
  </>
);

const START: TerminalLine[] = [
  { id: "login", content: "Last login: Wed Dec  2 18:51:07 on ttys001", tone: "dim" },
  { id: "1", content: <>{PROMPT}ls</> },
  {
    id: "2",
    content: (
      <>
        <span data-tone="accent">projects/</span> <span data-tone="accent">websites/</span>{" "}
        <span data-tone="accent">pages/</span> README.md
      </>
    ),
  },
  { id: "3", content: <>{PROMPT}vim</> },
  { id: "4", content: "bash: vim: command not found", tone: "error" },
];

function Echo() {
  const [lines, setLines] = useState(START);
  const [value, setValue] = useState("");
  return (
    <SystemWindow label="terminal" title="guest — bash — 64×16" css={{ w: "30rem", h: "17rem" }}>
      <TerminalScreen
        lines={lines}
        prompt={PROMPT}
        value={value}
        onValueChange={setValue}
        onSubmit={(command) => {
          setLines((current) => [
            ...current,
            {
              id: `${current.length}-in`,
              content: (
                <>
                  {PROMPT}
                  {command}
                </>
              ),
            },
            { id: `${current.length}-out`, content: command, tone: "dim" },
          ]);
          setValue("");
        }}
      />
    </SystemWindow>
  );
}

export const InAWindow: StoryObj = {
  render: () => (
    <div style={{ padding: 32, background: "linear-gradient(#5b7fa8, #2c4a6e)" }}>
      <Echo />
    </div>
  ),
};
