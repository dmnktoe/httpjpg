"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import { Box, useClientNow } from "@httpjpg/ui";

import { formatRelativeTime } from "@/lib/relative-time";

export interface BuildBadgeProps {
  repositoryUrl?: string;
  version?: string;
  buildTime?: string;
  commitSha?: string;
}

export function BuildBadge({ repositoryUrl, version, buildTime, commitSha }: BuildBadgeProps) {
  const now = useClientNow();
  const deployedAt = buildTime && now > 0 ? formatRelativeTime(buildTime, now) : null;

  if (!version && !commitSha && !buildTime) {
    return null;
  }

  const shortSha = commitSha ? commitSha.slice(0, SHORT_SHA_LENGTH) : null;
  const href = !repositoryUrl
    ? null
    : commitSha
      ? `${repositoryUrl}/commit/${commitSha}`
      : version
        ? `${repositoryUrl}/releases/tag/${version}`
        : null;

  const content = (
    <>
      <Box as="span" css={{ opacity: 60 }}>
        build:
      </Box>
      {version && (
        <Box as="span" css={{ opacity: 70 }}>
          {version}
        </Box>
      )}
      {shortSha && (
        <>
          <Box as="span" css={{ opacity: 40 }}>
            ·
          </Box>
          <Box as="span" css={{ opacity: 60 }}>
            {shortSha}
          </Box>
        </>
      )}
      {deployedAt && (
        <>
          <Box as="span" css={{ opacity: 40 }}>
            ·
          </Box>
          <Box as="span" css={{ opacity: 50 }}>
            deployed {deployedAt}
          </Box>
        </>
      )}
    </>
  );

  const lineCss = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
    minHeight: "5",
    color: "inherit",
    opacity: 80,
    fontFamily: "mono",
    fontSize: "xs",
    textDecoration: "none",
  } as const;

  if (!href) {
    return <Box css={lineCss}>{content}</Box>;
  }

  const label = version ?? shortSha ?? "build";

  return (
    <Box
      as="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackOutboundClick({ destination: "github", href, label })}
      css={lineCss}
    >
      {content}
    </Box>
  );
}

const SHORT_SHA_LENGTH = 7;
