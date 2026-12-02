"use client";

import { trackNavClick } from "@httpjpg/analytics";
import { Header, type HeaderProps } from "@httpjpg/ui";
import { usePathname } from "next/navigation";

export function TrackedHeader(props: Omit<HeaderProps, "onNavClick" | "variant">) {
  const pathname = usePathname();
  const isFeed = pathname === FEED_PATH || pathname?.startsWith(`${FEED_PATH}/`);
  return <Header {...props} variant={isFeed ? "slim" : "full"} onNavClick={trackNavClick} />;
}

const FEED_PATH = "/feed";
