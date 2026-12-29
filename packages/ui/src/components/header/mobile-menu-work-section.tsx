"use client";

import type { ReactNode } from "react";

import { formatYear } from "../../lib/format";
import { Box } from "../box/box";
import { NavLink } from "../nav-link/nav-link";
import type { NavClickPayload, WorkItem } from "./header";
import { workClickPayload, workHref } from "./work-nav";
import { WorkNavEmpty } from "./work-nav-empty";

interface MobileMenuWorkSectionProps {
  heading: ReactNode;
  work: WorkItem[];
  onItemClick: () => void;
  onNavClick?: (payload: NavClickPayload) => void;
}

export function MobileMenuWorkSection({
  heading,
  work,
  onItemClick,
  onNavClick,
}: MobileMenuWorkSectionProps) {
  return (
    <Box>
      <Box as="span" css={{ fontWeight: "bold" }}>
        {heading}
      </Box>
      <br />
      {work.length > 0 ? (
        work.map((item) => {
          const year = formatYear(item.date);
          return (
            <NavLink
              key={item.id}
              href={workHref(item)}
              isExternal={item.isExternal}
              showExternalIcon={item.isExternal}
              onClick={() => {
                onNavClick?.(workClickPayload(item, "mobile"));
                onItemClick();
              }}
              data-preview-image={item.imageUrl}
              css={{
                backgroundColor: item.isDraft ? "warning.200" : "transparent",
                color: item.isDraft ? "black" : "inherit",
                ...(item.isDraft && { padding: "2px 4px" }),
              }}
            >
              {item.isDraft && "[DRAFT] "}
              {year && (
                <Box as="span" css={{ fontStyle: "italic" }}>
                  {year}{" "}
                </Box>
              )}
              {item.title}
            </NavLink>
          );
        })
      ) : (
        <WorkNavEmpty />
      )}
    </Box>
  );
}
