"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function ScrollToTop() {
  const pathname = usePathname();
  // Back and forward restore their own position; only a new navigation starts at the top.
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
    if (traversed) {
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function decodePath(path: string): string {
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
}
