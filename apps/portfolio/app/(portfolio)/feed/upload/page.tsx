import { Container, Headline, Section } from "@httpjpg/ui";
import type { Metadata } from "next";

import { FeedComposer } from "@/components/feed/feed-composer";
import { SiteLocaleSync } from "@/components/ui/site-locale-sync";
import { ThemeSync } from "@/components/ui/theme-sync";
import { isPostSlug } from "@/lib/feed/publish";

export const instant = false;

export const metadata: Metadata = {
  title: "upload",
  robots: { index: false, follow: false },
};

interface UploadPageProps {
  searchParams: Promise<{ post?: string | string[] }>;
}

export default async function UploadPage({ searchParams }: UploadPageProps) {
  const { post } = await searchParams;
  const slug = typeof post === "string" && isPostSlug(post) ? post : undefined;

  return (
    <>
      <ThemeSync theme="light" />
      <SiteLocaleSync />
      <Section pt={{ base: "8", md: "16" }} pb={{ base: "16", md: "24" }}>
        <Container size="lg">
          <Headline level={1} marginBottom="8">
            {slug ? "edit post" : "new post"}
          </Headline>
          <FeedComposer key={slug ?? "new"} slug={slug} />
        </Container>
      </Section>
    </>
  );
}
