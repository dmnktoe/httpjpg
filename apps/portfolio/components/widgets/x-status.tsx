"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import {
  Box,
  FooterStatusLine,
  FooterStatusLineSeparator,
  FooterStatusLineText,
  FooterStatusLineThumb,
  Tooltip,
} from "@httpjpg/ui";

import { useDockOpener } from "@/components/providers/dock-provider";
import type { XPost, XProfile } from "@/lib/integrations/x-posts";

export interface XStatusProps {
  profile: XProfile | null;
  post: XPost | null;
  loaded: boolean;
}

function formatFollowerCount(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function XStatus({ profile, post, loaded }: XStatusProps) {
  const openWindow = useDockOpener("x-client");

  if (!profile || !post) {
    return loaded ? null : <FooterStatusLine label="x" loading />;
  }

  return (
    <FooterStatusLine
      label="x"
      onOpen={openWindow}
      openLabel="Open the timeline"
      href={post.url}
      onClick={() =>
        trackOutboundClick({
          destination: "x",
          href: post.url,
          label: post.text,
        })
      }
    >
      {profile.avatar && (
        <Tooltip label={`@${profile.username}`} css={{ flexShrink: 0 }}>
          <FooterStatusLineThumb src={profile.avatar} shape="circle" />
        </Tooltip>
      )}
      {profile.followerCount !== null && (
        <FooterStatusLineText fixed dim aria-label={`${profile.followerCount} followers`}>
          ({formatFollowerCount(profile.followerCount)})
        </FooterStatusLineText>
      )}
      <FooterStatusLineSeparator />
      <FooterStatusLineText maxWidth="260px">{post.text}</FooterStatusLineText>
      {post.isQuote && (
        <Box as="span" aria-label="quote post" css={{ flexShrink: 0, opacity: 40 }}>
          ❝
        </Box>
      )}
      {post.hasMedia && (
        <Box as="span" aria-label="has media" css={{ flexShrink: 0, opacity: 50 }}>
          ▣
        </Box>
      )}
    </FooterStatusLine>
  );
}
