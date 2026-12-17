import { env } from "@httpjpg/env";
import { Box, Container, FeedAppBar, FeedProfile, Marquee, Section } from "@httpjpg/ui";
import type { Metadata } from "next";

import { FeedStream } from "@/components/ui/feed-stream";
import { SiteLocaleSync } from "@/components/ui/site-locale-sync";
import { ThemeSync } from "@/components/ui/theme-sync";
import { generatePostSchema } from "@/lib/feed/schema";
import { toTickerItems } from "@/lib/feed/ticker";
import { getAuthor, getSiteConfig, getSocialProfiles, type SiteAuthor } from "@/lib/queries/config";
import { type FeedPage as FeedPageData, getFeedPage } from "@/lib/queries/feed";
import {
  generateBreadcrumbSchema,
  generateProfilePageSchema,
  JsonLd,
  schemaIds,
  toGraph,
} from "@/lib/schema-org";
import { STORYBLOK_SLUGS } from "@/lib/storyblok-slugs";

export const instant = false;

export const metadata: Metadata = {
  title: "feed",
  description: "Photo dumps and music, newest first.",
  alternates: { canonical: "/feed" },
};

export default async function FeedPage() {
  const [feed, author] = await Promise.all([getFeedPage(1), getAuthor()]);
  const ticker = toTickerItems(feed.posts);
  const schema = await buildFeedSchema(feed, author);

  return (
    <>
      <ThemeSync theme="light" />
      <SiteLocaleSync />
      <JsonLd data={schema} />
      <Section pt={{ base: "8", md: "16", lg: "8" }} pb={{ base: "16", md: "24" }}>
        <Container size="md">
          <FeedAppBar back={{ href: "/", label: "home" }} css={{ mx: { base: "-4", md: "0" } }}>
            <Box as="h1" aria-label="httpgram, the feed" css={{ m: 0, font: "inherit" }}>
              <Box as="span" aria-hidden="true">
                httpgr
                <Box
                  as="span"
                  css={{
                    mx: "0.04em",
                    color: "accent.300",
                    fontFamily: "sans",
                    fontSize: "0.5em",
                    verticalAlign: "0.2em",
                    textShadow: "0 -1px 0 rgba(0, 0, 0, 0.5), 0 0 0.5rem {colors.accent.400}",
                  }}
                >
                  ▲
                </Box>
                m
              </Box>
            </Box>
          </FeedAppBar>
          {author && (
            <FeedProfile
              name={author.name}
              avatarSrc={author.avatar}
              stats={[
                { value: String(feed.total), label: "posts" },
                { value: "∞", label: "followers" },
                { value: "0", label: "following" },
              ]}
              css={{ py: "4" }}
            >
              photo dumps and music, newest first ⋆.˚
            </FeedProfile>
          )}
          {ticker.length > 0 && (
            <Box
              aria-hidden="true"
              css={{ mx: { base: "-4", md: "0" }, borderTop: "1px solid {colors.neutral.300}" }}
            >
              <Marquee
                speed={40}
                css={{ px: { base: "4", md: "0" }, py: "2", fontFamily: "mono", fontSize: "sm" }}
              >
                {ticker.map((item) => `⋆ ${item} `).join("")}
              </Marquee>
            </Box>
          )}
          <FeedStream key={feed.posts[0]?.id ?? "empty"} initial={feed} />
        </Container>
      </Section>
    </>
  );
}

async function buildFeedSchema(feed: FeedPageData, author: SiteAuthor | null) {
  const [site, sameAs] = await Promise.all([getSiteConfig(), getSocialProfiles()]);
  const base = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const ids = schemaIds(base);
  const url = `${base}/${STORYBLOK_SLUGS.FEED}`;
  const isPartOf = site.name ? { "@id": ids.website } : undefined;
  const posts = feed.posts.map((post) =>
    generatePostSchema({
      url: `${base}${post.href}`,
      content: post.content,
      author: author ? { "@id": ids.person } : undefined,
      isPartOf,
      brief: true,
    }),
  );

  return toGraph([
    generateProfilePageSchema({
      url,
      name: "feed",
      personId: ids.person,
      person: author
        ? {
            name: author.name,
            url: author.url,
            image: author.avatar,
            sameAs,
            postCount: feed.total,
          }
        : undefined,
      hasPart: posts,
      isPartOf,
    }),
    generateBreadcrumbSchema([
      { name: site.name || "Home", url: `${base}/` },
      { name: STORYBLOK_SLUGS.FEED, url },
    ]),
  ]);
}
