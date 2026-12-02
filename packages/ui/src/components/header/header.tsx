"use client";

import { usePathname } from "next/navigation";
import type { ReactNode, RefObject } from "react";
import { useEffect, useRef, useState } from "react";

import { useBodyScrollLock } from "../../lib/use-body-scroll-lock";
import { Box } from "../box/box";
import { Container } from "../container/container";
import { Link } from "../link/link";
import { MiniPlayerSlot } from "../music-player/mini-player-slot";
import { SearchTrigger } from "../search-trigger/search-trigger";
import { HeaderScrollVeil } from "./header-scroll-veil";
import { MobileMenuButton } from "./mobile-menu-button";
import { MobileMenuContent } from "./mobile-menu-content";
import { Navigation } from "./navigation";

export interface NavItem {
  name: string;
  href: string;
  isExternal?: boolean;
}

export interface WorkItem {
  id: string;
  slug: string;
  title: string;
  imageUrl?: string;
  isDraft?: boolean;
  isExternal?: boolean;
  externalUrl?: string;
  date?: string;
}

export type NavClickSource = "desktop" | "mobile";
export type NavClickKind = "menu" | "work" | "home" | "music";

/** For the caller's analytics: `ui` has no analytics dependency. */
export interface NavClickPayload {
  label: string;
  href: string;
  source: NavClickSource;
  kind: NavClickKind;
  external?: boolean;
  variant?: "projects" | "websites";
  slug?: string;
}

export interface HeaderProps {
  nav: NavItem[];
  projectsWork?: WorkItem[];
  websitesWork?: WorkItem[];
  /** @default false */
  showSearch?: boolean;
  /** @default true */
  showScrollVeil?: boolean;
  /** @default "full" */
  variant?: "full" | "slim";
  onNavClick?: (payload: NavClickPayload) => void;
  children?: ReactNode;
}

export function Header({
  nav,
  projectsWork = [],
  websitesWork = [],
  showSearch = false,
  showScrollVeil = true,
  variant = "full",
  onNavClick,
  children,
}: HeaderProps) {
  const isSlim = variant === "slim";
  const [mobileMenuIsOpen, setMobileMenuIsOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const headerHeight = useElementHeight(headerRef);
  const pathname = usePathname();
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setMobileMenuIsOpen(false);
  }

  useBodyScrollLock(mobileMenuIsOpen);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileMenuIsOpen(false);
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      {showScrollVeil && <HeaderScrollVeil height={headerHeight} />}
      {mobileMenuIsOpen && headerHeight > 0 ? (
        <Box aria-hidden="true" style={{ height: headerHeight }} />
      ) : null}
      <Box
        as="header"
        ref={headerRef}
        data-variant={variant}
        // Fixed while the menu is open (close control on screen); the spacer keeps the flow for scroll-lock.
        css={{
          position: mobileMenuIsOpen ? "fixed" : "sticky",
          top: 0,
          right: 0,
          left: 0,
          zIndex: { base: "mobileMenuButton", lg: "header" },
          w: "full",
          py: isSlim ? 2 : 4,
          color: "pageFg",
          fontSize: "sm",
          bg: "transparent",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        <Container size="xl" px={{ base: 4, md: 6, lg: 8 }} center={false}>
          <Box
            css={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "12",
              w: "full",
            }}
          >
            <Box
              css={{
                display: { base: "block", lg: "none" },
                maxW: "64",
                fontSize: "xs",
                lineHeight: "snug",
              }}
            >
              <Box as="span" css={{ fontWeight: "bold" }}>
                ⇝HE𝓁𝓁O
              </Box>
              {isSlim ? " " : <br />}
              <Link
                href="/"
                onClick={() =>
                  onNavClick?.({
                    label: "www.httpjpg.com",
                    href: "/",
                    source: "mobile",
                    kind: "home",
                  })
                }
                css={{ color: "inherit", textDecoration: "underline", _hover: { opacity: 0.7 } }}
              >
                www.httpjpg.com
              </Link>
              {!isSlim && <br />}
              <Box as="span" css={{ opacity: 0.7, fontSize: "2xs" }}>
                {!isSlim && "ꫝꪊꫝꪊꪊꪊ ꫝꪻꪻρ &&& ꠹ρᧁ! 🎀"}
                {showSearch && (
                  <>
                    {" • "}
                    <SearchTrigger />
                  </>
                )}
                <MiniPlayerSlot />
              </Box>
            </Box>

            <Navigation
              nav={nav}
              projectsWork={projectsWork}
              websitesWork={websitesWork}
              showSearch={showSearch}
              variant={variant}
              onNavClick={onNavClick}
            />
            <MobileMenuButton isOpen={mobileMenuIsOpen} setIsOpen={setMobileMenuIsOpen} />
          </Box>
        </Container>

        <MobileMenuContent
          isOpen={mobileMenuIsOpen}
          setIsOpen={setMobileMenuIsOpen}
          nav={nav}
          projectsWork={projectsWork}
          websitesWork={websitesWork}
          onNavClick={onNavClick}
        />

        {children}
      </Box>
    </>
  );
}
Header.displayName = "Header";

function useElementHeight(ref: RefObject<HTMLElement | null>): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }
    const measure = () => setHeight(node.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return height;
}
