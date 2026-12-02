import { css } from "styled-system/css";

export function TerminalMiniature() {
  return (
    <span data-terminal-miniature="" className={FRAME_CLASS}>
      <span className={CASE_CLASS}>
        <span data-dock-target="" className={SCREEN_CLASS}>
          <span className={PROMPT_CLASS}>&gt;</span>
          <span data-terminal-cursor="" className={CURSOR_CLASS}>
            _
          </span>
          <span aria-hidden="true" className={GLARE_CLASS} />
        </span>
      </span>
    </span>
  );
}

const FRAME_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end",
  w: "full",
  h: "full",
});

const CASE_CLASS = css({
  display: "block",
  w: "2.25rem",
  h: "1.875rem",
  p: "0.1875rem",
  bg: "linear-gradient(to bottom, #fafafa, #c9cdd2 55%, #9aa1a9)",
  border: "1px solid #6f7780",
  borderRadius: "0.3125rem",
  boxShadow: "inset 0 1px 0 #ffffff, 0 0.125rem 0.1875rem rgba(0, 0, 0, 0.35)",
});

const SCREEN_CLASS = css({
  position: "relative",
  display: "block",
  h: "full",
  px: "0.1875rem",
  py: "0.125rem",
  color: "#f2f2f2",
  fontFamily: 'Monaco, Menlo, "DejaVu Sans Mono", ui-monospace, monospace',
  fontSize: "0.5625rem",
  fontWeight: "bold",
  lineHeight: "1",
  bg: "#050505",
  borderRadius: "0.1875rem",
  boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.7)",
  overflow: "hidden",
});

const PROMPT_CLASS = css({ color: "var(--work-accent, #f72585)" });

const CURSOR_CLASS = css({
  animation: "caretBlink 1s steps(1) infinite",
  _motionReduce: { animation: "none" },
});

const GLARE_CLASS = css({
  position: "absolute",
  inset: "0",
  bg: "linear-gradient(118deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 32%, transparent 32.5%)",
  pointerEvents: "none",
});
