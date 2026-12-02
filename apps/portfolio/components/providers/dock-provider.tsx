"use client";

import {
  type ComponentType,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

import type { DockStageProps } from "./dock-stage";

export interface DockProviderProps {
  children: ReactNode;
}

/** A widget that can be minimized into the dock. */
export interface DockEntry {
  id: string;
  /** Shown in the dock's bubble. */
  label: string;
  openLabel?: string;
  /** The miniature in the dock. */
  tile: ReactNode;
  /** The widget's own flag: its window sits in the dock. */
  minimized: boolean;
  /** Whether the widget floats over the page right now; in the page flow it has no dock. */
  enabled: boolean;
  /** The window the genie pours in and out. */
  getWindow: () => HTMLElement | null | undefined;
  /** Pixels of glow around the window the genie should carry along. */
  bleed?: number;
  /** Where focus goes once the window is back. */
  getFocusTarget?: () => HTMLElement | null | undefined;
  /** Writes the widget's flag once a genie has landed. */
  setMinimized: (minimized: boolean) => void;
}

export interface DockMotion {
  id: string;
  direction: "minimize" | "restore";
}

export interface DockItemControls {
  /** The window is in the dock or on its way there or back: hide it. */
  hidden: boolean;
  /** Pours the window into the dock; missing without a `DockProvider`. */
  minimize?: () => void;
}

interface DockRegistry {
  upsert: (entry: DockEntry) => void;
  remove: (id: string) => void;
  minimize: (id: string) => void;
}

// Split, so registering never depends on the motion: widgets stay put while genies come and go.
const DockRegistryContext = createContext<DockRegistry | null>(null);
const DockMotionContext = createContext<DockMotion | null>(null);

/**
 * The one dock of the site. Widgets register with `useDockItem`; the dock and the genie load
 * with the first minimize (or a visit that starts with something minimized), not with the page.
 */
export function DockProvider({ children }: DockProviderProps) {
  const [entries, setEntries] = useState<Record<string, DockEntry>>({});
  const [motion, setMotion] = useState<DockMotion | null>(null);
  // Items join at the right end, in the order they were minimized.
  const [order, setOrder] = useState<string[]>([]);
  const [Stage, setStage] = useState<ComponentType<DockStageProps> | null>(null);
  const entriesRef = useRef(entries);
  const motionRef = useRef<DockMotion | null>(null);
  const stageRef = useRef<Promise<boolean> | null>(null);

  useLayoutEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  const loadStage = useCallback(() => {
    stageRef.current ??= import("./dock-stage").then(
      (module) => {
        setStage(() => module.DockStage);
        return true;
      },
      () => {
        stageRef.current = null;
        // Without the dock nothing could bring a minimized window back.
        for (const entry of Object.values(entriesRef.current)) {
          if (entry.minimized) {
            entry.setMinimized(false);
          }
        }
        return false;
      },
    );
    return stageRef.current;
  }, []);

  const start = useCallback((next: DockMotion) => {
    if (motionRef.current) {
      return;
    }
    motionRef.current = next;
    setMotion(next);
    if (next.direction === "minimize") {
      setOrder((current) => [...current.filter((id) => id !== next.id), next.id]);
    }
  }, []);

  const minimize = useCallback(
    (id: string) => {
      if (motionRef.current) {
        return;
      }
      loadStage().then((loaded) => {
        if (loaded) {
          start({ id, direction: "minimize" });
        }
      });
    },
    [loadStage, start],
  );

  const restore = useCallback((id: string) => start({ id, direction: "restore" }), [start]);

  const settle = useCallback((done: DockMotion) => {
    const entry = entriesRef.current[done.id];
    motionRef.current = null;
    const minimized = done.direction === "minimize";
    // One commit shows the real window (or slot) and takes the genie's last frame away. The
    // registry learns the new state in that commit too: the widget only re-registers after it,
    // and a stale entry would empty the dock for a render and remount it.
    flushSync(() => {
      entry?.setMinimized(minimized);
      if (entry) {
        setEntries((current) => ({ ...current, [done.id]: { ...entry, minimized } }));
      }
      setMotion(null);
    });
    const focusTarget = minimized
      ? document.querySelector<HTMLElement>(`[data-dock-item="${done.id}"]`)
      : entry?.getFocusTarget?.();
    focusTarget?.focus({ preventScroll: true });
  }, []);

  const upsert = useCallback((entry: DockEntry) => {
    setEntries((current) => ({ ...current, [entry.id]: entry }));
  }, []);

  const remove = useCallback((id: string) => {
    setEntries(({ [id]: _removed, ...rest }) => rest);
  }, []);

  const registry = useMemo(() => ({ upsert, remove, minimize }), [upsert, remove, minimize]);

  const docked = Object.values(entries)
    .filter((entry) => entry.enabled && (entry.minimized || motion?.id === entry.id))
    .sort((a, b) => rank(order, a.id) - rank(order, b.id));
  const hasDocked = docked.length > 0;

  useEffect(() => {
    if (hasDocked) {
      loadStage();
    }
  }, [hasDocked, loadStage]);

  return (
    <DockRegistryContext.Provider value={registry}>
      <DockMotionContext.Provider value={motion}>
        {children}
        {Stage && <Stage items={docked} motion={motion} onSettle={settle} onOpen={restore} />}
      </DockMotionContext.Provider>
    </DockRegistryContext.Provider>
  );
}

/** Registers a widget with the dock; call it on every render, before any early return. */
export function useDockItem(entry: DockEntry): DockItemControls {
  const registry = useContext(DockRegistryContext);
  const motion = useContext(DockMotionContext);

  useLayoutEffect(() => {
    registry?.upsert(entry);
  });

  useLayoutEffect(() => {
    return () => registry?.remove(entry.id);
  }, [registry, entry.id]);

  if (!registry) {
    return { hidden: false };
  }
  return {
    hidden: entry.enabled && (entry.minimized || motion?.id === entry.id),
    minimize: () => registry.minimize(entry.id),
  };
}

/** Items minimized on an earlier page come first; the rest in the order they came in. */
function rank(order: string[], id: string): number {
  return order.indexOf(id);
}
