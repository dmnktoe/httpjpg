import type { MouseEventHandler } from "react";

import { formatYear } from "../../lib/format";
import { Box } from "../box/box";
import { NavLink } from "../nav-link/nav-link";
import { Favicon } from "./favicon";
import type { WorkItem } from "./header";
import { workHref, type WorkNavVariant } from "./work-nav";

interface WorkNavLinkProps {
  work: WorkItem;
  variant: WorkNavVariant;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

const DRAFT_PADDING = {
  projects: "2px 4px",
  websites: "0 4px",
} as const;

export function WorkNavLink({ work, variant, onClick }: WorkNavLinkProps) {
  const year = formatYear(work.date);

  return (
    <NavLink
      variant={variant}
      href={workHref(work)}
      isExternal={work.isExternal}
      showExternalIcon={work.isExternal}
      data-preview-image={work.imageUrl}
      onClick={onClick}
      css={{
        ...WORK_LINK_FLEX,
        backgroundColor: work.isDraft ? "warning.200" : "transparent",
        color: work.isDraft ? "black" : "inherit",
        ...(work.isDraft && { padding: DRAFT_PADDING[variant] }),
      }}
    >
      <Box as="span" css={WORK_LABEL_STYLES}>
        {work.isDraft && "[DRAFT] "}
        {year && (
          <Box as="span" css={{ fontStyle: "italic" }}>
            {year}{" "}
          </Box>
        )}
        <Favicon href={work.externalUrl ?? (work.isExternal ? work.slug : "")} />
        {work.title}
      </Box>
    </NavLink>
  );
}

const WORK_LINK_FLEX = {
  display: "flex",
  alignItems: "center",
} as const;

const WORK_LABEL_STYLES = {
  minWidth: 0,
  flex: "1 1 auto",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;
