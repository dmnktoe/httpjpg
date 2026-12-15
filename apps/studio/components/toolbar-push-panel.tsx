"use client";

import { useState } from "react";
import { css } from "styled-system/css";

import type { ExportedGrid } from "./grid-export";
import { btn } from "./toolbar-css";

interface ToolbarPushPanelProps {
  open: boolean;
  exported: ExportedGrid;
  onStatus(next: ToolbarStatus): void;
}

export type ToolbarStatus =
  | { kind: "idle" }
  | { kind: "ok"; text: string }
  | { kind: "error"; text: string };

export function ToolbarPushPanel({ open, exported, onStatus }: ToolbarPushPanelProps) {
  const [slug, setSlug] = useState("");
  const [mode, setMode] = useState<"append" | "replace">("append");
  const [replaceIndex, setReplaceIndex] = useState(0);
  const [pushing, setPushing] = useState(false);

  const handlePush = async () => {
    if (!slug) {
      onStatus({ kind: "error", text: "Enter target story full_slug" });
      return;
    }
    setPushing(true);
    onStatus({ kind: "idle" });
    try {
      const res = await fetch("/api/push", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug,
          grid: exported,
          mode,
          replaceIndex: mode === "replace" ? replaceIndex : undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        action?: "appended" | "replaced";
        index?: number;
      };
      if (!res.ok || !data.ok) {
        onStatus({ kind: "error", text: data.error ?? `HTTP ${res.status}` });
      } else {
        const verb = data.action === "replaced" ? "Replaced" : "Appended";
        const where = typeof data.index === "number" ? ` at body[${data.index}]` : "";
        onStatus({ kind: "ok", text: `${verb}${where} in ${slug}` });
      }
    } catch (e) {
      onStatus({ kind: "error", text: (e as Error).message });
    } finally {
      setPushing(false);
    }
  };

  if (!open) {
    return null;
  }

  return (
    <div
      className={css({
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 2,
        width: "100%",
        mt: 1,
        pt: 2,
        borderColor: "pageBorder",
        borderTop: "1px solid",
      })}
    >
      <label className={css({ display: "flex", flex: 1, alignItems: "center", gap: 1 })}>
        <span className={css({ opacity: 0.6, whiteSpace: "nowrap" })}>Target full_slug</span>
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          aria-label="Target full_slug"
          placeholder="e.g. work/example or studio/scratch"
          className={css({
            flex: 1,
            padding: 1,
            color: "pageFg",
            fontFamily: "mono",
            fontSize: "sm",
            bg: "pageBg",
            border: "1px solid",
            borderColor: "pageBorder",
          })}
        />
      </label>

      <div
        className={css({
          display: "inline-flex",
          border: "1px solid",
          borderColor: "pageBorder",
        })}
      >
        {(["append", "replace"] as const).map((m) => {
          const active = m === mode;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={active}
              className={css({
                padding: "1px 8px",
                color: active ? "pageBg" : "pageFg",
                fontFamily: "mono",
                fontSize: "sm",
                bg: active ? "pageFg" : "pageBg",
                border: "none",
                cursor: "pointer",
                _hover: { color: "pageBg", bg: "pageFg" },
              })}
            >
              {m === "append" ? "Append" : "Replace"}
            </button>
          );
        })}
      </div>

      {mode === "replace" && (
        <label className={css({ display: "flex", alignItems: "center", gap: 1 })}>
          <span className={css({ opacity: 0.6, whiteSpace: "nowrap" })}>body[N]</span>
          <input
            type="number"
            min={0}
            value={replaceIndex}
            aria-label="body[N]"
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n) && n >= 0) setReplaceIndex(n);
            }}
            className={css({
              width: "50px",
              padding: 1,
              color: "pageFg",
              fontFamily: "mono",
              fontSize: "sm",
              bg: "pageBg",
              border: "1px solid",
              borderColor: "pageBorder",
            })}
          />
        </label>
      )}

      <button type="button" onClick={handlePush} disabled={pushing} className={btn}>
        {pushing ? "Pushing…" : mode === "replace" ? "Replace in story" : "Append to story"}
      </button>
    </div>
  );
}
