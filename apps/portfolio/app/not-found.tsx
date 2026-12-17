import {
  ASCII_404,
  ASCII_DIVIDER_DOTS,
  AsciiArt,
  Box,
  Button,
  Center,
  Container,
  Headline,
  Paragraph,
  VStack,
} from "@httpjpg/ui";
import type { Metadata } from "next";

import { SiteLocaleSync } from "@/components/ui/site-locale-sync";
import { ThemeSync } from "@/components/ui/theme-sync";

export const metadata: Metadata = { title: "Not Found" };

export default function RootNotFound() {
  return (
    <Center minHeight="60vh">
      <ThemeSync theme="light" />
      <SiteLocaleSync />
      <Container size="sm">
        <VStack gap="6" align="center">
          <AsciiArt inline label="404 — page not found" css={{ opacity: 0.85, fontSize: "sm" }}>
            {ASCII_404}
          </AsciiArt>
          <Box css={{ textAlign: "center" }}>
            <Headline level={1}>⇝404⇝</Headline>
            <Paragraph align="center" css={{ mt: "4", mb: "6", opacity: 0.7, fontFamily: "mono" }}>
              The page you're looking for doesn't exist or has been moved.
            </Paragraph>
            <Box as="span" css={{ opacity: 0.4, fontFamily: "mono", fontSize: "xs" }}>
              {ASCII_DIVIDER_DOTS}
            </Box>
          </Box>
          <Button href="/" size="sm">
            ↳ Back to Home
          </Button>
        </VStack>
      </Container>
    </Center>
  );
}
