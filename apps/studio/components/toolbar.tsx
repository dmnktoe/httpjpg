"use client";

import { useState } from "react";
import { css } from "styled-system/css";

import type { ExportedGrid } from "./grid-export";
import { type GridSettings, SPACING_OPTIONS, type Viewport } from "./lib";
import { ColField } from "./toolbar-col-field";
import { btn } from "./toolbar-css";
import { ToolbarPushPanel, type ToolbarStatus } from "./toolbar-push-panel";
import { SelectField } from "./toolbar-select-field";

interface ToolbarProps {
  settings: GridSettings;
  onSettingsChange(next: GridSettings): void;
  viewport: Viewport;
  onViewportChange(next: Viewport): void;
  exported: ExportedGrid;
  itemCount: number;
  pushEnabled: boolean;
  siteUrl: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo(): void;
  onRedo(): void;
  onImport(): void;
  onClear(): void;
}

const VIEWPORTS: { id: Viewport; label: string }[] = [
  { id: "base", label: "Mobile" },
  { id: "md", label: "Tablet" },
  { id: "lg", label: "Desktop" },
];

export function Toolbar({
  settings,
  onSettingsChange,
  viewport,
  onViewportChange,
  exported,
  itemCount,
  pushEnabled,
  siteUrl,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onImport,
  onClear,
}: ToolbarProps) {
  const siteHost = (siteUrl ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const [showPush, setShowPush] = useState(false);
  const [status, setStatus] = useState<ToolbarStatus>({ kind: "idle" });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(exported, null, 2));
      setStatus({ kind: "ok", text: "JSON copied" });
    } catch {
      setStatus({ kind: "error", text: "Clipboard failed" });
    }
  };

  return (
    <header
      className={css({
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 3,
        padding: 3,
        fontFamily: "mono",
        fontSize: "sm",
        borderColor: "pageBorder",
        borderBottom: "1px solid",
      })}
    >
      <span
        className={css({
          display: "inline-flex",
          alignItems: "baseline",
          gap: 1,
          fontFamily: "mono",
          fontSize: "sm",
        })}
      >
        <span>hello</span>
        <a
          href={siteUrl || "/"}
          className={css({
            color: "pageFg",
            textDecoration: "underline",
            _hover: { opacity: 0.7 },
          })}
        >
          {siteHost || "httpjpg"}
        </a>
        <span className={css({ opacity: 0.6 })}>/ Studio</span>
      </span>
      <span className={css({ opacity: 0.6 })}>{itemCount} items</span>

      <Divider />

      <div
        className={css({
          display: "inline-flex",
          border: "1px solid",
          borderColor: "pageBorder",
        })}
      >
        {VIEWPORTS.map((v) => {
          const isActive = v.id === viewport;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onViewportChange(v.id)}
              aria-pressed={isActive}
              className={css({
                padding: "1px 8px",
                color: isActive ? "pageBg" : "pageFg",
                fontFamily: "mono",
                fontSize: "sm",
                bg: isActive ? "pageFg" : "pageBg",
                border: "none",
                cursor: "pointer",
                _hover: { color: "pageBg", bg: "pageFg" },
              })}
            >
              {v.label}
            </button>
          );
        })}
      </div>

      <Divider />

      <ColField
        label="Cols"
        active={viewport === "base"}
        value={settings.columns}
        onChange={(v) => onSettingsChange({ ...settings, columns: v })}
      />
      <ColField
        label="Cols (md)"
        active={viewport === "md"}
        value={settings.columnsMd ?? settings.columns}
        onChange={(v) => onSettingsChange({ ...settings, columnsMd: v })}
      />
      <ColField
        label="Cols (lg)"
        active={viewport === "lg"}
        value={settings.columnsLg ?? settings.columns}
        onChange={(v) => onSettingsChange({ ...settings, columnsLg: v })}
      />
      <SelectField
        label="Gap"
        value={settings.gap}
        options={SPACING_OPTIONS}
        onChange={(v) => onSettingsChange({ ...settings, gap: v })}
      />

      <Divider />

      <button type="button" onClick={onUndo} disabled={!canUndo} className={btn} title="Undo (⌘Z)">
        Undo
      </button>
      <button type="button" onClick={onRedo} disabled={!canRedo} className={btn} title="Redo (⇧⌘Z)">
        Redo
      </button>

      <Divider />

      <button type="button" onClick={onImport} className={btn}>
        Import…
      </button>
      <button type="button" onClick={handleCopy} className={btn}>
        Copy JSON
      </button>
      {pushEnabled && (
        <button
          type="button"
          onClick={() => setShowPush((s) => !s)}
          className={btn}
          aria-pressed={showPush}
        >
          {showPush ? "Hide push" : "Push…"}
        </button>
      )}
      <button type="button" onClick={onClear} className={btn}>
        Clear
      </button>

      {status.kind !== "idle" && (
        <output
          className={css({
            ml: "auto",
            color: status.kind === "error" ? "danger.500" : "success.500",
          })}
        >
          {status.text}
        </output>
      )}

      {pushEnabled && <ToolbarPushPanel open={showPush} exported={exported} onStatus={setStatus} />}
    </header>
  );
}

function Divider() {
  return (
    <span
      className={css({
        width: "1px",
        height: "20px",
        bg: "pageBorder",
      })}
      aria-hidden
    />
  );
}
