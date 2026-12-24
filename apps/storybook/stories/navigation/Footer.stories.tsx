import {
  ASCII_DIVIDER_WAVE,
  AsciiArt,
  Box,
  CloudflareLogo,
  Footer,
  FooterStatusLine,
  FooterStatusLineSeparator,
  FooterStatusLineText,
  Link,
  Paragraph,
} from "@httpjpg/ui";

import preview from "#.storybook/preview";

/** Site footer. Pass widgets as children; texture is optional. */
const meta = preview.meta({
  title: "Navigation/Footer",
  component: Footer,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
  argTypes: {
    backgroundImage: {
      control: "text",
      description: "Background image URL",
    },
    footerLinks: {
      control: "object",
      description: "Navigation links from CMS",
    },
    copyrightText: {
      control: "text",
      description: "Copyright text to display",
    },
    widgets: {
      control: false,
      description: "Widget area content (badges, status, etc.)",
    },
    userbars: {
      control: false,
      description: "Classic 350×19 userbars, shown below the wave divider",
    },
    showVersion: {
      control: "boolean",
      description: "Show version info",
    },
    version: {
      control: "text",
      description: "Version string to display",
    },
    versionHref: {
      control: "text",
      description: "URL the version links to (underline on hover)",
    },
    lastUpdated: {
      control: "text",
      description: "Last-updated text shown before the version",
    },
    showCookieSettings: {
      control: "boolean",
      description:
        "Shows Cookie Settings; clicks dispatch `openCookieSettings` unless `onCookieSettingsClick` is set",
      table: { defaultValue: { summary: "false" } },
    },
    cookiePolicyHref: {
      control: "text",
      description: "Optional Cookie Policy link next to Cookie Settings",
    },
  },
});

const hideOnMobile = { display: { base: "none", md: "block" } } as const;

export const Default = meta.story({
  args: {
    backgroundImage: "https://www.httpjpg.com/images/footer_bg.png",
    footerLinks: [
      { name: "Legal", href: "/legal", isExternal: false },
      { name: "Privacy", href: "/privacy", isExternal: false },
    ],
    copyrightText: "༺yl33ly httpjpg icon.icon.iconn te3shay༻",
    showVersion: true,
    version: "v1.0.0",
    versionHref: "https://github.com/dmnktoe/httpjpg/releases/tag/v1.0.0",
    lastUpdated: "last updated 2026-05-27",
  },
});

export const WithCookieSettings = meta.story({
  args: {
    backgroundImage: "https://www.httpjpg.com/images/footer_bg.png",
    footerLinks: [
      { name: "Legal", href: "/legal", isExternal: false },
      { name: "Privacy", href: "/privacy", isExternal: false },
    ],
    copyrightText: "© 2025 httpjpg",
    showCookieSettings: true,
    cookiePolicyHref: "/cookie-policy",
  },
});

export const WithWidgets = meta.story({
  args: {
    backgroundImage: "https://www.httpjpg.com/images/footer_bg.png",
    footerLinks: [
      { name: "Legal", href: "/legal", isExternal: false },
      { name: "Privacy", href: "/privacy", isExternal: false },
    ],
    copyrightText: "© 2025 httpjpg",
    widgets: (
      <Box
        css={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "4",
        }}
      >
        <Box css={{ opacity: 0.8, fontFamily: "mono", fontSize: "xs" }}>
          discord: 🟢 <span style={{ color: "#22C55E" }}>online</span> · Playing Spotify
        </Box>
        <FooterStatusLine href="https://www.cloudflare.com">
          <FooterStatusLineText fixed dim>
            FRA
          </FooterStatusLineText>
          <FooterStatusLineSeparator />
          <FooterStatusLineText fixed dim>
            DE
          </FooterStatusLineText>
          <FooterStatusLineSeparator />
          <CloudflareLogo />
          <FooterStatusLineSeparator css={hideOnMobile} />
          <FooterStatusLineText fixed dim css={hideOnMobile}>
            1.2K blocked
          </FooterStatusLineText>
          <FooterStatusLineSeparator css={hideOnMobile} />
          <FooterStatusLineText fixed dim css={hideOnMobile}>
            92% cached
          </FooterStatusLineText>
        </FooterStatusLine>
        <AsciiArt
          label="signoff"
          css={{
            my: "5",
            opacity: 0.3,
            fontSize: "xs",
            letterSpacing: "0.2em",
          }}
        >
          {ASCII_DIVIDER_WAVE}
        </AsciiArt>
      </Box>
    ),
    showVersion: true,
    version: "v1.0.0",
    versionHref: "https://github.com/dmnktoe/httpjpg/releases/tag/v1.0.0",
  },
});

/** Footer without background image. */
export const NoBackground = meta.story({
  globals: { theme: "light" },
  args: {
    footerLinks: [
      { name: "Legal", href: "/legal", isExternal: false },
      { name: "Privacy", href: "/privacy", isExternal: false },
    ],
  },
  render: (args) => <Footer {...args} css={{ bg: "neutral.100" }} />,
});

export const CustomContent = meta.story({
  args: {
    backgroundImage: "https://www.httpjpg.com/images/footer_bg.png",
  },
  render: (args) => (
    <Footer {...args}>
      <Box
        css={{
          filter: "drop-shadow(0 35px 35px rgba(0,0,0,0.25))",
        }}
      >
        <Paragraph css={{ mb: "4" }}>🎀 ୧ꔛꗃ˖ Custom Footer Content ･ﾟ⋆</Paragraph>
        <Box css={{ opacity: 0.8, fontSize: "sm" }}>
          <Link href="/about">About</Link>
          {" · "}
          <Link href="/contact">Contact</Link>
          {" · "}
          <Link href="/work">Work</Link>
        </Box>
        <Box css={{ mt: "6", fontSize: "xs" }}>⋆.˚ ᡣ𐭩 httpjpg × 2025 ･ﾟ⋆</Box>
      </Box>
    </Footer>
  ),
});

export const MultiSection = meta.story({
  args: {
    backgroundImage: "https://www.httpjpg.com/images/footer_bg.png",
  },
  render: (args) => (
    <Footer {...args}>
      <Box
        css={{
          display: "flex",
          flexDirection: { base: "column", md: "row" },
          justifyContent: "center",
          gap: "12",
          textAlign: { base: "center", md: "left" },
          filter: "drop-shadow(0 35px 35px rgba(0,0,0,0.25))",
        }}
      >
        <Box>
          <Box
            css={{
              mb: "4",
              opacity: 0.5,
              fontSize: "xs",
              letterSpacing: "0.15em",
            }}
          >
            NAVIGATION
          </Box>
          <Box css={{ fontSize: "sm" }}>
            <Link href="/">Home</Link>
            <br />
            <Link href="/about">About</Link>
            <br />
            <Link href="/work">Work</Link>
            <br />
            <Link href="/contact">Contact</Link>
          </Box>
        </Box>

        <Box>
          <Box
            css={{
              mb: "4",
              opacity: 0.5,
              fontSize: "xs",
              letterSpacing: "0.15em",
            }}
          >
            LEGAL
          </Box>
          <Box css={{ fontSize: "sm" }}>
            <Link href="/legal">Legal</Link>
            <br />
            <Link href="/privacy">Privacy</Link>
            <br />
            <Link href="/terms">Terms</Link>
          </Box>
        </Box>

        <Box>
          <Box
            css={{
              mb: "4",
              opacity: 0.5,
              fontSize: "xs",
              letterSpacing: "0.15em",
            }}
          >
            SOCIAL
          </Box>
          <Box css={{ fontSize: "sm" }}>
            <Link href="https://instagram.com" isExternal>
              Instagram
            </Link>
            <br />
            <Link href="https://twitter.com" isExternal>
              Twitter
            </Link>
            <br />
            <Link href="https://github.com" isExternal>
              GitHub
            </Link>
          </Box>
        </Box>
      </Box>

      <Box css={{ mt: "12", mb: "6" }}>*ੈ✩‧₊˚༺☆༻*ੈ✩‧₊˚</Box>

      <Box css={{ opacity: 0.6, fontSize: "xs" }}>
        ༺yl33ly httpjpg icon.icon.iconn te3shay༻
        <br />© 2025 httpjpg
      </Box>
    </Footer>
  ),
});

export const Minimal = meta.story({
  globals: { theme: "light" },
  args: {},
  render: (args) => (
    <Footer {...args} css={{ py: "12", bg: "neutral.50" }}>
      <Box css={{ opacity: 0.7, fontSize: "sm" }}>⋆.˚ httpjpg × 2025 ･ﾟ⋆</Box>
    </Footer>
  ),
});
