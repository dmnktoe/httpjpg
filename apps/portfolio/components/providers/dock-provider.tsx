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

export interface DockEntry {
  id: string;
  label: string;
  openLabel?: string;
  tile: ReactNode;
  minimized: boolean;
  enabled: boolean;
  getWindow: () => HTMLElement | null | undefined;
  bleed?: number;
  getFocusTarget?: () => HTMLElement | null | undefined;
  setMinimized: (minimized: boolean) => void;
}

export interface DockLinkEntry {
  id: string;
  label: string;
  openLabel?: string;
  href: string;
  tile: ReactNode;
  enabled: boolean;
}

export interface DockMotion {
  id: string;
  direction: "minimize" | "restore";
}

export interface DockItemControls {
  hidden: boolean;
  minimize?: () => void;
}

interface DockRegistry {
  upsert: (entry: DockEntry) => void;
  remove: (id: string) => void;
  minimize: (id: string) => void;
  upsertLink: (link: DockLinkEntry) => void;
  removeLink: (id: string) => void;
}

const DockRegistryContext = createContext<DockRegistry | null>(null);
const DockMotionContext = createContext<DockMotion | null>(null);

export function DockProvider({ children }: DockProviderProps) {
  const [entries, setEntries] = useState<Record<string, DockEntry>>({});
  const [links, setLinks] = useState<Record<string, DockLinkEntry>>({});
  const [motion, setMotion] = useState<DockMotion | null>(null);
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

  const upsertLink = useCallback((link: DockLinkEntry) => {
    setLinks((current) => ({ ...current, [link.id]: link }));
  }, []);

  const removeLink = useCallback((id: string) => {
    setLinks(({ [id]: _removed, ...rest }) => rest);
  }, []);

  const registry = useMemo(
    () => ({ upsert, remove, minimize, upsertLink, removeLink }),
    [upsert, remove, minimize, upsertLink, removeLink],
  );

  const docked = Object.values(entries)
    .filter((entry) => entry.enabled && (entry.minimized || motion?.id === entry.id))
    .sort((a, b) => rank(order, a.id) - rank(order, b.id));
  const shownLinks = Object.values(links).filter((link) => link.enabled);
  const hasDocked = docked.length > 0 || shownLinks.length > 0;

  useEffect(() => {
    if (hasDocked) {
      loadStage();
    }
  }, [hasDocked, loadStage]);

  return (
    <DockRegistryContext.Provider value={registry}>
      <DockMotionContext.Provider value={motion}>
        {children}
        {Stage && (
          <Stage
            items={docked}
            links={shownLinks}
            motion={motion}
            onSettle={settle}
            onOpen={restore}
          />
        )}
      </DockMotionContext.Provider>
    </DockRegistryContext.Provider>
  );
}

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

export function useDockLink(link: DockLinkEntry | null) {
  const registry = useContext(DockRegistryContext);
  const id = link?.id;

  useLayoutEffect(() => {
    if (link) {
      registry?.upsertLink(link);
    }
  });

  useLayoutEffect(() => {
    if (!id) {
      return;
    }
    return () => registry?.removeLink(id);
  }, [registry, id]);
}

function rank(order: string[], id: string): number {
  return order.indexOf(id);
}
