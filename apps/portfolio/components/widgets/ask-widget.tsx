"use client";

import {
  trackAskAction,
  trackAskComplete,
  trackAskError,
  trackAskSubmit,
  trackSearchOpen,
  trackSearchSelect,
} from "@httpjpg/analytics";
import {
  type CommandPaletteAction,
  CommandPalette,
  type CommandPaletteMediaItem,
  type CommandPaletteResult,
  type CommandPaletteStatus,
  OPEN_SEARCH_EVENT,
} from "@httpjpg/ui";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { type AskNavigateAction, readAskStream } from "@/lib/search/ask-stream";
import {
  clearRecentSearches,
  rememberSearch,
  useRecentSearches,
} from "@/lib/search/recent-searches";

export interface AskWidgetProps {
  askEnabled?: boolean;
}

const SEARCH_DEBOUNCE_MS = 140;

interface SearchResponse {
  results?: Array<{
    id: string;
    title: string;
    href: string;
    kind: "work" | "page";
    excerpt?: string;
    media?: CommandPaletteMediaItem[];
  }>;
  suggestions?: string[];
  terms?: string[];
}

export function AskWidget({ askEnabled = true }: AskWidgetProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CommandPaletteResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [terms, setTerms] = useState<string[]>([]);
  const recents = useRecentSearches();
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<Array<{ title: string; href: string }>>([]);
  const [action, setAction] = useState<AskNavigateAction>();
  const [status, setStatus] = useState<CommandPaletteStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [searchError, setSearchError] = useState<string>();

  const searchAbort = useRef<AbortController>(null);
  const askAbort = useRef<AbortController>(null);

  const close = useCallback(() => {
    searchAbort.current?.abort();
    askAbort.current?.abort();
    setIsOpen(false);
    setStatus("idle");
  }, []);

  const openFrom = useCallback((source: "keyboard" | "trigger") => {
    setIsOpen((open) => {
      if (!open) {
        trackSearchOpen(source);
      }
      return true;
    });
  }, []);

  const [menuPathname, setMenuPathname] = useState(pathname);
  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setIsOpen(false);
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setIsOpen((open) => {
          if (open) {
            return false;
          }
          trackSearchOpen("keyboard");
          return true;
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleOpen = () => openFrom("trigger");
    window.addEventListener(OPEN_SEARCH_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_SEARCH_EVENT, handleOpen);
  }, [openFrom]);

  // However it closes (Escape, ⌘K, a route change, unmount), nothing keeps streaming behind it.
  useEffect(() => {
    if (isOpen) {
      return;
    }
    searchAbort.current?.abort();
    askAbort.current?.abort();
  }, [isOpen]);

  useEffect(() => {
    return () => {
      searchAbort.current?.abort();
      askAbort.current?.abort();
    };
  }, []);

  // Reopened over a remembered query: searching until the debounced search answers, not "no matches".
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen && query.trim()) {
      setStatus("searching");
    }
  }

  const trimmedQuery = isOpen ? query.trim() : "";
  if (!trimmedQuery && (results.length > 0 || suggestions.length > 0 || status !== "idle")) {
    setResults([]);
    setSuggestions([]);
    setStatus("idle");
  }

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    const controller = new AbortController();
    searchAbort.current?.abort();
    searchAbort.current = controller;

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (response.status === 429) {
          if (controller.signal.aborted || searchAbort.current !== controller) {
            return;
          }
          // Not "no matches": the search did not run. Ask shares the limit, so it waits too.
          setResults([]);
          setSuggestions([]);
          setSearchError(rateLimitMessage(response.headers.get("Retry-After")));
          setStatus("idle");
          return;
        }
        if (!response.ok) {
          throw new Error(`Search failed with ${response.status}`);
        }
        const data = (await response.json()) as SearchResponse;
        // A superseded search must not write its results or report "idle" over a newer stream.
        if (controller.signal.aborted || searchAbort.current !== controller) {
          return;
        }
        setResults(data.results ?? []);
        setSuggestions(data.suggestions ?? []);
        setTerms(data.terms ?? []);
        setSearchError(undefined);
        setStatus("idle");
      } catch (error) {
        if (controller.signal.aborted || searchAbort.current !== controller) {
          return;
        }
        console.error("Search request failed:", error);
        setResults([]);
        setSuggestions([]);
        setSearchError(undefined);
        setStatus("idle");
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  const handleSelect = useCallback(
    (result: CommandPaletteResult) => {
      trackSearchSelect({
        kind: result.kind,
        href: result.href,
        queryLength: query.trim().length,
        title: result.title,
      });
      rememberSearch(query);
      close();
      if (result.href.startsWith("http")) {
        window.open(result.href, "_blank", "noopener,noreferrer");
        return;
      }
      router.push(result.href);
    },
    [close, query, router],
  );

  const handleAsk = useCallback(async (question: string) => {
    // A debounced search still in flight would report "idle" over the streaming answer.
    searchAbort.current?.abort();

    const controller = new AbortController();
    askAbort.current?.abort();
    askAbort.current = controller;

    setAnswer("");
    setSources([]);
    setAction(undefined);
    setErrorMessage(undefined);
    setStatus("answering");
    rememberSearch(question);
    trackAskSubmit({ queryLength: question.trim().length });

    let sourceCount = 0;
    let hasAction = false;

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
        signal: controller.signal,
      });

      if (response.status === 429) {
        setStatus("error");
        setErrorMessage(rateLimitMessage(response.headers.get("Retry-After")));
        trackAskError({ reason: "rate_limited" });
        return;
      }

      if (!response.ok || !response.body) {
        setStatus("error");
        const reason =
          response.status === 503
            ? "Ask is not available on this deployment."
            : "The answer failed. Try the search results instead.";
        setErrorMessage(reason);
        trackAskError({ reason: response.status === 503 ? "unavailable" : "http_error" });
        return;
      }

      for await (const event of readAskStream(response.body)) {
        if (event.type === "sources") {
          sourceCount = event.sources.length;
          setSources(event.sources);
        } else if (event.type === "delta") {
          setAnswer((current) => current + event.text);
        } else if (event.type === "action") {
          hasAction = true;
          setAction(event.action);
        } else {
          setStatus("error");
          setErrorMessage(
            event.error === "ai_busy"
              ? `The model is busy. Try again ${waitHint(event.retryAfter, "in a moment")}.`
              : "The answer failed. Try the search results instead.",
          );
          trackAskError({ reason: event.error === "ai_busy" ? "ai_busy" : "stream_error" });
          return;
        }
      }

      setStatus("idle");
      trackAskComplete({ hasAction, sourceCount });
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }
      console.error("Ask request failed:", error);
      setStatus("error");
      setErrorMessage("The answer failed. Try the search results instead.");
      trackAskError({ reason: "network_error" });
    }
  }, []);

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    if (value.trim()) {
      setStatus("searching");
    }
    askAbort.current?.abort();
    setAnswer("");
    setSources([]);
    setAction(undefined);
    setErrorMessage(undefined);
  }, []);

  const handleAction = useCallback(
    (target: CommandPaletteAction) => {
      trackAskAction({ href: target.href, title: target.title, kind: target.kind });
      close();
      router.push(target.href);
    },
    [close, router],
  );

  return (
    <CommandPalette
      open={isOpen}
      query={query}
      results={results}
      suggestions={suggestions}
      highlightTerms={terms}
      recents={recents}
      answer={answer}
      sources={sources}
      action={action}
      status={status}
      errorMessage={errorMessage}
      searchError={searchError}
      askEnabled={askEnabled}
      onQueryChange={handleQueryChange}
      onClose={close}
      onSelect={handleSelect}
      onAsk={handleAsk}
      onAction={handleAction}
      onClearRecents={clearRecentSearches}
    />
  );
}

function rateLimitMessage(retryAfter: string | null): string {
  return `Too many requests from here. Try again ${waitHint(retryAfter, "in a minute")}.`;
}

function waitHint(seconds: number | string | null | undefined, fallback: string): string {
  const value = Math.ceil(Number(seconds));
  return Number.isFinite(value) && value > 0 ? `in ${value} s` : fallback;
}
