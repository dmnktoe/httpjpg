"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function ScrollToTop() {
  const pathname = usePathname();
  const traversedTo = useRef<string>(null);

  useEffect(() => {
    const handlePopState = () => {
      traversedTo.current = decodePath(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const traversed = traversedTo.current === decodePath(pathname);
    traversedTo.current = null;
    if (traversed || hashTarget()) {
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function hashTarget(): HTMLElement | null {
  const id = decodePath(window.location.hash.slice(1));
  return id ? document.getElementById(id) : null;
}

function decodePath(path: string): string {
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
}
