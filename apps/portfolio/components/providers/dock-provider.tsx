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
  fade?: boolean;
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

interface DockOpener {
  ids: string[];
  open: (id: string) => void;
}

const DockRegistryContext = createContext<DockRegistry | null>(null);
const DockOpenerContext = createContext<DockOpener | null>(null);
const DockMotionContext = createContext<DockMotion[]>([]);

export function DockProvider({ children }: DockProviderProps) {
  const [entries, setEntries] = useState<Record<string, DockEntry>>({});
  const [links, setLinks] = useState<Record<string, DockLinkEntry>>({});
  const [motions, setMotions] = useState<DockMotion[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [Stage, setStage] = useState<ComponentType<DockStageProps> | null>(null);
  const entriesRef = useRef(entries);
  const motionsRef = useRef<DockMotion[]>([]);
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

  const start = useCallback((next: DockMotion[]) => {
    if (motionsRef.current.length > 0 || next.length === 0) {
      return;
    }
    motionsRef.current = next;
    setMotions(next);
    const joining = next.filter((motion) => motion.direction === "minimize").map(({ id }) => id);
    if (joining.length > 0) {
      setOrder((current) => [...current.filter((id) => !joining.includes(id)), ...joining]);
    }
  }, []);

  const minimize = useCallback(
    (id: string) => {
      if (motionsRef.current.length > 0) {
        return;
      }
      loadStage().then((loaded) => {
        if (loaded) {
          start([{ id, direction: "minimize" }]);
        }
      });
    },
    [loadStage, start],
  );

  const minimizeAll = useCallback(() => {
    start(
      openWindows(entriesRef.current)
        .map((entry) => ({ id: entry.id, centre: centreOf(entry) }))
        .sort((a, b) => a.centre - b.centre)
        .map(({ id }): DockMotion => ({ id, direction: "minimize", fade: true })),
    );
  }, [start]);

  const restore = useCallback((id: string) => start([{ id, direction: "restore" }]), [start]);

  const open = useCallback(
    (id: string) => {
      loadStage().then((loaded) => {
        const entry = entriesRef.current[id];
        if (loaded && entry?.enabled && entry.minimized) {
          restore(id);
        }
      });
    },
    [loadStage, restore],
  );

  const settle = useCallback((done: DockMotion) => {
    const entry = entriesRef.current[done.id];
    const running = motionsRef.current.filter((motion) => motion.id !== done.id);
    motionsRef.current = running;
    const minimized = done.direction === "minimize";
    flushSync(() => {
      entry?.setMinimized(minimized);
      if (entry) {
        setEntries((current) => ({ ...current, [done.id]: { ...entry, minimized } }));
      }
      setMotions(running);
    });
    if (running.length > 0) {
      return;
    }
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
    .filter((entry) => entry.enabled && (entry.minimized || isMoving(motions, entry.id)))
    .sort((a, b) => rank(order, a.id) - rank(order, b.id));
  const openable = docked
    .filter((entry) => entry.minimized && !isMoving(motions, entry.id))
    .map((entry) => entry.id)
    .join(ID_SEPARATOR);
  const opener = useMemo(
    () => ({ ids: openable ? openable.split(ID_SEPARATOR) : [], open }),
    [openable, open],
  );
  const shownLinks = Object.values(links).filter((link) => link.enabled);
  const canMinimizeAll = openWindows(entries).length >= MINIMIZE_ALL_FROM;
  const hasDocked = docked.length > 0 || shownLinks.length > 0 || canMinimizeAll;

  useEffect(() => {
    if (hasDocked) {
      loadStage();
    }
  }, [hasDocked, loadStage]);

  return (
    <DockRegistryContext.Provider value={registry}>
      <DockMotionContext.Provider value={motions}>
        <DockOpenerContext.Provider value={opener}>{children}</DockOpenerContext.Provider>
        {Stage && (
          <Stage
            items={docked}
            links={shownLinks}
            motions={motions}
            onSettle={settle}
            onOpen={restore}
            onMinimizeAll={canMinimizeAll ? minimizeAll : undefined}
          />
        )}
      </DockMotionContext.Provider>
    </DockRegistryContext.Provider>
  );
}

export function useDockItem(entry: DockEntry): DockItemControls {
  const registry = useContext(DockRegistryContext);
  const motions = useContext(DockMotionContext);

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
    hidden: entry.enabled && (entry.minimized || isMoving(motions, entry.id)),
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

export function useDockOpener(id: string): (() => void) | undefined {
  const opener = useContext(DockOpenerContext);

  if (!opener?.ids.includes(id)) {
    return undefined;
  }
  return () => opener.open(id);
}

function rank(order: string[], id: string): number {
  return order.indexOf(id);
}

function isMoving(motions: DockMotion[], id: string): boolean {
  return motions.some((motion) => motion.id === id);
}

function openWindows(entries: Record<string, DockEntry>): DockEntry[] {
  return Object.values(entries).filter((entry) => entry.enabled && !entry.minimized);
}

function centreOf(entry: DockEntry): number {
  const box = entry.getWindow()?.getBoundingClientRect();
  return box ? box.left + box.width / 2 : 0;
}

const MINIMIZE_ALL_FROM = 2;
const ID_SEPARATOR = " ";
