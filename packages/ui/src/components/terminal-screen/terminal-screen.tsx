"use client";

import {
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";

export type TerminalTone = "output" | "dim" | "error" | "accent";

export interface TerminalLine {
  id: string;
  content: ReactNode;
  tone?: TerminalTone;
}

export interface TerminalScreenProps {
  lines: TerminalLine[];
  prompt: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  busy?: boolean;
  inputLabel?: string;
  css?: SystemStyleObject;
}

export function TerminalScreen({
  lines,
  prompt,
  value,
  onValueChange,
  onSubmit,
  onKeyDown,
  busy = false,
  inputLabel = "Command",
  css: cssProp,
}: TerminalScreenProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const ownInputRef = useRef<HTMLInputElement>(null);
  const [caret, setCaret] = useState(value.length);
  const [focused, setFocused] = useState(false);

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) {
      scroller.scrollTop = scroller.scrollHeight;
    }
  }, [lines, busy]);

  const at = Math.min(caret, value.length);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!busy) {
      onSubmit(value);
    }
  };

  const syncCaret = () => setCaret(ownInputRef.current?.selectionStart ?? value.length);

  const handleScreenMouseUp = () => {
    if (!window.getSelection?.()?.toString()) {
      ownInputRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <Box
      ref={scrollRef}
      role="log"
      aria-live="polite"
      data-terminal-screen=""
      data-no-drag=""
      onMouseUp={handleScreenMouseUp}
      css={{
        flex: "1",
        minH: "0",
        overflowY: "auto",
        px: "0.5rem",
        py: "0.375rem",
        color: "#f2f2f2",
        fontFamily: TERMINAL_FONT,
        fontSize: "0.6875rem",
        lineHeight: "0.875rem",
        bg: "rgba(14, 14, 16, 0.88)",
        backdropFilter: "blur(12px) saturate(140%)",
        cursor: "text",
        scrollbarWidth: "thin",
        scrollbarColor: "rgba(255, 255, 255, 0.25) transparent",
        "& ::selection": { color: "#0e0e10", bg: "rgba(242, 242, 242, 0.85)" },
        "& [data-tone=dim]": { color: "#8c8c8c" },
        "& [data-tone=error]": { color: "#ff6b6b" },
        "& [data-tone=accent]": { color: ACCENT },
        "& a, & button": {
          p: "0",
          color: "inherit",
          textDecoration: "underline",
          textDecorationColor: "rgba(242, 242, 242, 0.35)",
          bg: "transparent",
          border: "none",
          cursor: "pointer",
          font: "inherit",
          textUnderlineOffset: "2px",
          _hover: { color: ACCENT, textDecorationColor: "currentColor" },
          _focusVisible: { outline: "1px solid", outlineColor: ACCENT, outlineOffset: "1px" },
        },
        ...cssProp,
      }}
    >
      {lines.map((line) => (
        <Box
          key={line.id}
          data-terminal-line=""
          data-tone={line.tone ?? "output"}
          css={{ minH: "0.875rem", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
        >
          {line.content}
        </Box>
      ))}
      <Box
        as="form"
        onSubmit={handleSubmit}
        data-terminal-prompt=""
        data-busy={busy || undefined}
        css={{ display: "flex", minH: "0.875rem", "&[data-busy]": { opacity: 0 } }}
      >
        <Box as="span" css={{ flexShrink: 0, whiteSpace: "pre" }}>
          {prompt}
        </Box>
        <Box as="span" css={{ position: "relative", flex: "1", minW: "0" }}>
          <Box as="span" aria-hidden="true" css={{ whiteSpace: "pre" }}>
            {value.slice(0, at)}
            <Box
              as="span"
              data-terminal-cursor=""
              data-focused={focused || undefined}
              css={{
                position: "relative",
                outline: "1px solid rgba(242, 242, 242, 0.85)",
                outlineOffset: "-1px",
                "&[data-focused]": { outline: "none" },
                "&[data-focused]::before": {
                  position: "absolute",
                  inset: "0",
                  content: '""',
                  bg: "rgba(242, 242, 242, 0.9)",
                  mixBlendMode: "difference",
                  animation: "caretBlink 1.06s steps(1) infinite",
                },
                _motionReduce: { "&[data-focused]::before": { animation: "none" } },
              }}
            >
              {value[at] ?? " "}
            </Box>
            {value.slice(at + 1)}
          </Box>
          <input
            ref={ownInputRef}
            aria-label={inputLabel}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            onChange={(event) => {
              onValueChange(event.target.value);
              setCaret(event.target.selectionStart ?? event.target.value.length);
            }}
            onSelect={syncCaret}
            onKeyDown={onKeyDown}
            onKeyUp={syncCaret}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              margin: 0,
              padding: 0,
              color: "transparent",
              caretColor: "transparent",
              font: "inherit",
              background: "transparent",
              border: "none",
              outline: "none",
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}

const ACCENT = "var(--work-accent, #f72585)";

const TERMINAL_FONT = 'Monaco, Menlo, "DejaVu Sans Mono", ui-monospace, monospace';
