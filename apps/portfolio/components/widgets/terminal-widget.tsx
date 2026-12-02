"use client";

import { trackAskComplete, trackAskError, trackAskSubmit } from "@httpjpg/analytics";
import {
  FloatingWidget,
  SystemWindow,
  type TerminalLine,
  TerminalScreen,
  useHasMounted,
  useMediaQuery,
} from "@httpjpg/ui";
import { useRouter } from "next/navigation";
import { type KeyboardEvent, lazy, type ReactNode, useEffect, useRef, useState } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import { readAskStream } from "@/lib/search/ask-stream";
import { completeInput } from "@/lib/terminal/complete";
import { promptPath, type TerminalDir, type TerminalFs } from "@/lib/terminal/fs";
import {
  lastLogin,
  runCommand,
  type ShellLine,
  type ShellLink,
  type ShellSegment,
} from "@/lib/terminal/shell";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

export interface TerminalWidgetProps {
  fs: TerminalFs;
  version?: string;
  askEnabled: boolean;
}

const TerminalMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.TerminalMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const minimizedFlag = createVisitFlag("httpjpg:terminal-minimized", true);

export function TerminalWidget({ fs, version, askEnabled }: TerminalWidgetProps) {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const router = useRouter();
  const dock = useDockItem({
    id: "terminal",
    label: "terminal",
    openLabel: "Open the terminal again",
    tile: <TerminalMiniature />,
    minimized,
    enabled: mounted && floating,
    getWindow: () => document.querySelector<HTMLElement>("[data-terminal]"),
    getFocusTarget: () => document.querySelector<HTMLElement>("[data-terminal] input"),
    setMinimized: minimizedFlag.write,
  });

  const [bootedAt] = useState(() => new Date());
  const [lines, setLines] = useState<TerminalLine[]>(() => [
    { id: "login", content: lastLogin(bootedAt), tone: "dim" },
    { id: "hint", content: "type help to look around.", tone: "dim" },
  ]);
  const [value, setValue] = useState("");
  const [cwd, setCwd] = useState<TerminalDir | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyAt, setHistoryAt] = useState<number | null>(null);
  const [links, setLinks] = useState<ShellLink[]>([]);
  const [busy, setBusy] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const lineIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (!mounted) {
    return null;
  }

  const nextId = () => {
    lineIdRef.current += 1;
    return `line-${lineIdRef.current}`;
  };

  const append = (shellLines: ShellLine[]) => {
    if (shellLines.length === 0) {
      return;
    }
    setLines((current) => [
      ...current,
      ...shellLines.map((line) => ({ id: nextId(), content: renderSegments(line, follow) })),
    ]);
  };

  const echo = (command: string, at: TerminalDir | null = cwd) => {
    setLines((current) => [
      ...current,
      { id: nextId(), content: <Prompt cwd={at} command={command} /> },
    ]);
  };

  function follow(link: ShellLink) {
    if (link.external) {
      window.open(link.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(link.href);
    }
  }

  const handleSubmit = (command: string) => {
    echo(command);
    setValue("");
    setHistoryAt(null);
    const trimmed = command.trim();
    const nextHistory = trimmed ? [...history, trimmed] : history;
    setHistory(nextHistory);

    const result = runCommand(
      command,
      { cwd, history: nextHistory, links },
      { fs, now: new Date(), bootedAt, version, askEnabled },
    );
    append(result.lines);
    if (result.cwd !== undefined) {
      setCwd(result.cwd);
    }

    const effect = result.effect;
    if (effect?.type === "clear") {
      setLines([]);
    } else if (effect?.type === "open") {
      follow(effect.link);
    } else if (effect?.type === "find") {
      void find(effect.query);
    } else if (effect?.type === "ask") {
      void ask(effect.question);
    } else if (effect?.type === "close") {
      minimizedFlag.write(true);
    } else if (effect?.type === "tilt") {
      tiltPage();
    }
  };

  async function find(query: string) {
    const controller = start();
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=8`, {
        signal: controller.signal,
      });
      if (response.status === 429) {
        append([errorLine(`find: too many requests — try again ${retryHint(response)}`)]);
        return;
      }
      if (!response.ok) {
        append([errorLine("find: the search failed")]);
        return;
      }
      const { results } = (await response.json()) as {
        results: Array<{ title: string; href: string; kind: string; date?: string }>;
      };
      if (results.length === 0) {
        append([[{ text: `find: nothing for “${query}”`, tone: "dim" }]]);
        return;
      }
      const found = results.map((result) => ({
        title: result.title,
        href: result.href,
        external: !result.href.startsWith("/"),
      }));
      setLinks(found);
      append(numbered(found));
    } catch {
      if (!controller.signal.aborted) {
        append([errorLine("find: the network is gone")]);
      }
    } finally {
      stop(controller);
    }
  }

  async function ask(question: string) {
    const controller = start();
    const answerId = nextId();
    let answer = "";
    let sources: ShellLink[] = [];
    let hasAction = false;
    trackAskSubmit({ queryLength: question.length });

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
        signal: controller.signal,
      });
      if (response.status === 429) {
        append([errorLine(`ask: too many questions — try again ${retryHint(response)}`)]);
        trackAskError({ reason: "rate_limited" });
        return;
      }
      if (!response.ok || !response.body) {
        append([
          errorLine(response.status === 503 ? "ask: not available here" : "ask: the answer failed"),
        ]);
        trackAskError({ reason: response.status === 503 ? "unavailable" : "http_error" });
        return;
      }

      setLines((current) => [...current, { id: answerId, content: "…" }]);
      for await (const event of readAskStream(response.body)) {
        if (event.type === "sources") {
          sources = event.sources.map((source) => ({ ...source, external: false }));
        } else if (event.type === "delta") {
          answer += event.text;
          const text = answer;
          setLines((current) =>
            current.map((line) => (line.id === answerId ? { ...line, content: text } : line)),
          );
        } else if (event.type === "action") {
          hasAction = true;
        } else {
          append([
            errorLine(
              event.error === "ai_busy"
                ? `ask: the model is busy — try again ${event.retryAfter ? `in ${event.retryAfter}s` : "in a moment"}`
                : "ask: the answer failed",
            ),
          ]);
          trackAskError({ reason: event.error === "ai_busy" ? "ai_busy" : "stream_error" });
          return;
        }
      }

      const cited = sources.some((_, index) => answer.includes(`[${index + 1}]`));
      if (cited) {
        setLinks(sources);
        append(numbered(sources, (index) => answer.includes(`[${index + 1}]`)));
      }
      trackAskComplete({ hasAction, sourceCount: sources.length });
    } catch {
      if (!controller.signal.aborted) {
        append([errorLine("ask: the network is gone")]);
        trackAskError({ reason: "network_error" });
      }
    } finally {
      stop(controller);
    }
  }

  function start() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy(true);
    return controller;
  }

  function stop(controller: AbortController) {
    if (abortRef.current === controller) {
      abortRef.current = null;
      setBusy(false);
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const completion = completeInput(value, cwd, fs, askEnabled);
      setValue(completion.value);
      if (completion.options.length > 1) {
        echo(value);
        append([[{ text: completion.options.join("  "), tone: "dim" }]]);
      }
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      if (history.length === 0) {
        return;
      }
      const from = historyAt ?? history.length;
      const to = event.key === "ArrowUp" ? Math.max(0, from - 1) : from + 1;
      if (to >= history.length) {
        setHistoryAt(null);
        setValue("");
      } else {
        setHistoryAt(to);
        setValue(history[to] ?? "");
      }
    } else if (event.ctrlKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      if (busy) {
        abortRef.current?.abort();
        append([[{ text: "^C", tone: "dim" }]]);
      } else {
        echo(`${value}^C`);
      }
      setValue("");
    } else if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      setLines([]);
    }
  };

  return (
    <FloatingWidget
      data-terminal=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      data-zoomed={zoomed || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      noDragSelector="[data-no-drag]"
      css={{
        position: "fixed",
        bottom: "4.75rem",
        left: "calc(50% - 15rem)",
        zIndex: "widget",
        display: "none",
        w: "30rem",
        h: "17rem",
        lg: { display: "block" },
        "&[data-zoomed]": { left: "calc(50% - 23rem)", w: "46rem", h: "27rem" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <SystemWindow
        label="terminal"
        title={zoomed ? "guest — bash — 100×28" : "guest — bash — 64×16"}
        onClose={() => minimizedFlag.write(true)}
        onMinimize={dock.minimize}
        onZoom={() => setZoomed((current) => !current)}
        zoomed={zoomed}
        css={{ h: "full", bg: "transparent" }}
      >
        <TerminalScreen
          lines={lines}
          prompt={<PromptLabel cwd={cwd} />}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            setHistoryAt(null);
          }}
          onSubmit={handleSubmit}
          onKeyDown={handleKeyDown}
          busy={busy}
          inputLabel="Terminal command"
        />
      </SystemWindow>
    </FloatingWidget>
  );
}

function Prompt({ cwd, command }: { cwd: TerminalDir | null; command: string }) {
  return (
    <>
      <PromptLabel cwd={cwd} />
      {command}
    </>
  );
}

function PromptLabel({ cwd }: { cwd: TerminalDir | null }) {
  return (
    <>
      <span data-tone="accent">guest@httpjpg</span>
      <span data-tone="dim">{` ${promptPath(cwd)} $ `}</span>
    </>
  );
}

function renderSegments(line: ShellLine, follow: (link: ShellLink) => void): ReactNode {
  return line.map((segment, index) => <Segment key={index} segment={segment} follow={follow} />);
}

function Segment({
  segment,
  follow,
}: {
  segment: ShellSegment;
  follow: (link: ShellLink) => void;
}) {
  const link = segment.link;
  if (link) {
    return (
      <button
        type="button"
        data-tone={segment.tone}
        title={link.external ? `${link.title} ↗` : link.title}
        onClick={() => follow(link)}
      >
        {segment.text}
      </button>
    );
  }
  return segment.tone ? <span data-tone={segment.tone}>{segment.text}</span> : <>{segment.text}</>;
}

function numbered(links: ShellLink[], shown: (index: number) => boolean = () => true): ShellLine[] {
  return [
    ...links.flatMap((link, index) =>
      shown(index)
        ? [
            [
              { text: `  [${index + 1}] `, tone: "dim" as const },
              { text: link.title, link },
              ...(link.external ? [{ text: " ↗", tone: "dim" as const }] : []),
            ],
          ]
        : [],
    ),
    [{ text: "open <n> to go there.", tone: "dim" }],
  ];
}

function errorLine(text: string): ShellLine {
  return [{ text, tone: "error" }];
}

function retryHint(response: Response): string {
  const seconds = Number.parseInt(response.headers.get("Retry-After") ?? "", 10);
  return Number.isFinite(seconds) && seconds > 0 ? `in ${seconds}s` : "in a minute";
}

function tiltPage() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  document.body.animate?.(
    [
      { transform: "none" },
      { transform: "rotate(-1.5deg) translateY(0.5rem)" },
      { transform: "rotate(1deg)" },
      { transform: "none" },
    ],
    { duration: 900, easing: "ease-in-out" },
  );
}
