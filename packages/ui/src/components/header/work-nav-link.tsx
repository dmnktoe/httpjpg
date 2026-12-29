import type { MouseEventHandler } from "react";

import { formatYear } from "../../lib/format";
import { Box } from "../box/box";
import { NavLink } from "../nav-link/nav-link";
import { Favicon } from "./favicon";
import type { WorkItem } from "./header";
import { workHref } from "./work-nav";

interface WorkNavLinkProps {
  work: WorkItem;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export function WorkNavLink({ work, onClick }: WorkNavLinkProps) {
  const year = formatYear(work.date);

  return (
    <NavLink
      href={workHref(work)}
      isExternal={work.isExternal}
      showExternalIcon={work.isExternal}
      data-preview-image={work.imageUrl}
      onClick={onClick}
      css={{
        ...WORK_LINK_FLEX,
        backgroundColor: work.isDraft ? "warning.200" : "transparent",
        color: work.isDraft ? "black" : "inherit",
        ...(work.isDraft && { padding: "2px 4px" }),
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
