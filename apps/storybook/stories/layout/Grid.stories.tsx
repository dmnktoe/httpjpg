import { Box, Grid, GridItem, Headline, Image, Paragraph } from "@httpjpg/ui";

import preview from "#.storybook/preview";

import {
  GRID_ALIGN_OPTIONS,
  GRID_COLUMN_OPTIONS,
  GRID_FLOW_OPTIONS,
  GRID_JUSTIFY_OPTIONS,
  spacingArgType,
} from "../shared/storybook-helpers";

/** 12-column grid. Pair with `GridItem` for span and placement. */
const meta = preview.meta({
  title: "Layout/Grid",
  component: Grid,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
  argTypes: {
    columns: {
      control: { type: "select" as const },
      options: GRID_COLUMN_OPTIONS,
      description: "Number of columns in the grid",
      table: {
        defaultValue: { summary: "12" },
      },
    },
    gap: spacingArgType("Gap between grid items (using spacing tokens)", "4"),
    align: {
      control: { type: "select" as const },
      options: GRID_ALIGN_OPTIONS,
      description: "Vertical alignment of items in their grid areas (alignItems)",
      table: {
        defaultValue: { summary: "stretch" },
      },
    },
    justify: {
      control: { type: "select" as const },
      options: GRID_JUSTIFY_OPTIONS,
      description: "Horizontal alignment of items in their grid areas (justifyItems)",
      table: {
        defaultValue: { summary: "stretch" },
      },
    },
    flow: {
      control: { type: "select" as const },
      options: GRID_FLOW_OPTIONS,
      description: "Auto-flow direction",
      table: {
        defaultValue: { summary: "row" },
      },
    },
    fullWidth: {
      control: "boolean",
      description: "Full width",
      table: {
        defaultValue: { summary: "false" },
      },
    },
  },
});

export const Basic = meta.story({
  globals: { theme: "light" },
  args: {
    columns: 3,
    gap: 6,
    align: "stretch",
    justify: "start",
    flow: "row",
    fullWidth: false,
    children: null,
  },
  render: (args) => (
    <Box css={{ minH: "600px", p: "8", bg: "neutral.50" }}>
      <Box css={{ mb: "4", opacity: 0.6, fontFamily: "mono", fontSize: "xs" }}>
        columns: {args.columns} | gap: {args.gap} | align: {args.align} | justify: {args.justify} |
        flow: {args.flow}
      </Box>
      <Grid
        columns={args.columns}
        gap={args.gap}
        align={args.align}
        justify={args.justify}
        flow={args.flow}
        fullWidth={args.fullWidth}
        css={{ gridAutoRows: "300px" }}
      >
        <Box
          style={{
            justifySelf: args.justify,
            alignSelf: args.align,
            maxWidth: args.justify === "stretch" ? "none" : "200px",
          }}
        >
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/a1811c6510/video-still-1.png/m/2000x1125/smart/filters:quality(75)"
            alt="Video still 1"
            aspectRatio="4/3"
          />
        </Box>
        <Box
          style={{
            justifySelf: args.justify,
            alignSelf: args.align,
            maxWidth: args.justify === "stretch" ? "none" : "200px",
          }}
        >
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/89c84d7bcc/video-still-2.png/m/2000x1125/smart/filters:quality(75)"
            alt="Video still 2"
            aspectRatio="16/9"
          />
        </Box>
        <Box
          style={{
            justifySelf: args.justify,
            alignSelf: args.align,
            maxWidth: args.justify === "stretch" ? "none" : "200px",
          }}
        >
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/075de8f14e/video-still-3.png/m/2000x1125/smart/filters:quality(75)"
            alt="Video still 3"
            aspectRatio="1/1"
          />
        </Box>
        <Box
          style={{
            justifySelf: args.justify,
            alignSelf: args.align,
            maxWidth: args.justify === "stretch" ? "none" : "200px",
          }}
        >
          <Image
            src="https://a.storyblok.com/f/281211/2000x1500/bff231d512/2024_10_11_klosterkirche_nordshausen_time_this_wild_beast_in_the_jungle_0215.jpg/m/2000x1125/smart/filters:quality(75)"
            alt="Klosterkirche"
            aspectRatio="4/3"
          />
        </Box>
        <Box
          style={{
            justifySelf: args.justify,
            alignSelf: args.align,
            maxWidth: args.justify === "stretch" ? "none" : "200px",
          }}
        >
          <Image
            src="https://a.storyblok.com/f/281211/1500x2000/e04c56fe25/2024_10_11_klosterkirche_nordshausen_time_this_wild_beast_in_the_jungle_0225.jpg/m/2000x1125/smart/filters:quality(75)"
            alt="Klosterkirche 2"
            aspectRatio="3/4"
          />
        </Box>
        <Box
          style={{
            justifySelf: args.justify,
            alignSelf: args.align,
            maxWidth: args.justify === "stretch" ? "none" : "200px",
          }}
        >
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/a1811c6510/video-still-1.png/m/2000x1125/smart/filters:quality(75)"
            alt="Video still 1"
            aspectRatio="21/9"
          />
        </Box>
      </Grid>
    </Box>
  ),
});

/** Colored boxes for trying the layout controls. */
export const BasicWithBoxes = meta.story({
  globals: { theme: "light" },
  args: {
    columns: 3,
    gap: 6,
    align: "stretch",
    justify: "start",
    flow: "row",
    fullWidth: false,
    children: null,
  },
  render: (args) => (
    <Box css={{ minH: "600px", p: "8", bg: "neutral.50" }}>
      <Box css={{ mb: "4", opacity: 0.6, fontFamily: "mono", fontSize: "xs" }}>
        columns: {args.columns} | gap: {args.gap} | align: {args.align} | justify: {args.justify} |
        flow: {args.flow}
      </Box>
      <Grid
        columns={args.columns}
        gap={args.gap}
        align="start"
        justify="start"
        flow={args.flow}
        fullWidth={args.fullWidth}
        css={{ gridAutoRows: "300px" }}
      >
        <Box
          style={{
            alignSelf: args.align,
            justifySelf: args.justify,
          }}
          css={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            w: args.justify === "stretch" ? "100%" : "120px",
            h: args.align === "stretch" ? "100%" : "120px",
            color: "white",
            fontSize: "3xl",
            fontWeight: "bold",
            bg: "blue.500",
          }}
        >
          1
        </Box>
        <Box
          style={{
            alignSelf: args.align,
            justifySelf: args.justify,
          }}
          css={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            w: args.justify === "stretch" ? "100%" : "120px",
            h: args.align === "stretch" ? "100%" : "120px",
            color: "white",
            fontSize: "3xl",
            fontWeight: "bold",
            bg: "red.500",
          }}
        >
          2
        </Box>
        <Box
          style={{
            alignSelf: args.align,
            justifySelf: args.justify,
          }}
          css={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            w: args.justify === "stretch" ? "100%" : "120px",
            h: args.align === "stretch" ? "100%" : "120px",
            color: "white",
            fontSize: "3xl",
            fontWeight: "bold",
            bg: "green.500",
          }}
        >
          3
        </Box>
        <Box
          style={{
            alignSelf: args.align,
            justifySelf: args.justify,
          }}
          css={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            w: args.justify === "stretch" ? "100%" : "120px",
            h: args.align === "stretch" ? "100%" : "120px",
            color: "white",
            fontSize: "3xl",
            fontWeight: "bold",
            bg: "purple.500",
          }}
        >
          4
        </Box>
        <Box
          style={{
            alignSelf: args.align,
            justifySelf: args.justify,
          }}
          css={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            w: args.justify === "stretch" ? "100%" : "120px",
            h: args.align === "stretch" ? "100%" : "120px",
            color: "white",
            fontSize: "3xl",
            fontWeight: "bold",
            bg: "orange.500",
          }}
        >
          5
        </Box>
        <Box
          style={{
            alignSelf: args.align,
            justifySelf: args.justify,
          }}
          css={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            w: args.justify === "stretch" ? "100%" : "120px",
            h: args.align === "stretch" ? "100%" : "120px",
            color: "white",
            fontSize: "3xl",
            fontWeight: "bold",
            bg: "pink.500",
          }}
        >
          6
        </Box>
      </Grid>
    </Box>
  ),
});

/** Magazine-style 12-column editorial layout. */
export const MagazineLayout = meta.story({
  globals: { theme: "light" },
  args: {
    children: null,
    columns: 12,
    gap: 0,
  },
  render: (args) => (
    <Grid {...args} css={{ px: "16", py: "32", bg: "white" }}>
      <GridItem colSpan={8} colStart={3}>
        <Image
          src="https://a.storyblok.com/f/281211/5000x2400/609e58d1fb/outlet-store_slideshow-1.jpg/m/2000x1125/smart/filters:quality(75)"
          alt="Outlet Store Hero"
          aspectRatio="16/9"
        />
      </GridItem>

      <GridItem colSpan={6} colStart={4}>
        <Box css={{ mt: "40", mb: "40" }}>
          <Box
            css={{
              mb: "6",
              opacity: 0.5,
              fontSize: "xs",
              letterSpacing: "0.15em",
            }}
          >
            ⇝ᵣₑcꫀₙₜ TH1𝓃𝑔S
          </Box>
          <Headline level={2} css={{ fontSize: "3rem", fontWeight: 700, lineHeight: 1.1 }}>
            ⋆.˚ ᡣ𐭩 Creative Direction
          </Headline>
        </Box>
      </GridItem>

      <GridItem colSpan={5} colStart={2}>
        <Box css={{ mt: "20" }}>
          <Image
            src="https://a.storyblok.com/f/281211/1500x2000/e04c56fe25/2024_10_11_klosterkirche_nordshausen_time_this_wild_beast_in_the_jungle_0225.jpg/m/2000x1125/smart/filters:quality(75)"
            alt="Portrait"
            aspectRatio="3/4"
          />
        </Box>
      </GridItem>

      <GridItem colSpan={3} colStart={9}>
        <Box css={{ mt: "48" }}>
          <Image
            src="https://a.storyblok.com/f/281211/5000x2400/7de0835b62/outlet-store_slideshow-2.jpg/m/2000x1125/smart/filters:quality(75)"
            alt="Outlet Store Detail"
            aspectRatio="1/1"
          />
        </Box>
      </GridItem>

      <GridItem colSpan={3} colStart={9}>
        <Box css={{ mt: "20", pr: "8" }}>
          <Paragraph css={{ opacity: 0.7, fontSize: "sm", lineHeight: 2 }}>
            🎀 ୧ꔛꗃ˖ Embracing the space between elements creates rhythm and allows each piece to
            breathe ･ﾟ⋆
          </Paragraph>
        </Box>
      </GridItem>

      <GridItem colSpan={10} colStart={2}>
        <Box css={{ mt: "64", mb: "64" }}>
          <Image
            src="https://a.storyblok.com/f/281211/5000x2400/92dcf912ab/outlet-store_slideshow-3.jpg/m/2000x1125/smart/filters:quality(75)"
            alt="Outlet Store Wide"
            aspectRatio="21/9"
          />
        </Box>
      </GridItem>

      <GridItem colSpan={6} colStart={4}>
        <Box css={{ mb: "56" }}>
          <Headline
            level={3}
            css={{
              fontSize: "2rem",
              fontWeight: 600,
              lineHeight: 1.3,
              textAlign: "center",
            }}
          >
            ⋆.˚ "Less, but better" ⋆.˚✮
          </Headline>
        </Box>
      </GridItem>

      <GridItem colSpan={4} colStart={2}>
        <Image
          src="https://a.storyblok.com/f/281211/2000x1500/bff231d512/2024_10_11_klosterkirche_nordshausen_time_this_wild_beast_in_the_jungle_0215.jpg/m/2000x1125/smart/filters:quality(75)"
          alt="Left"
          aspectRatio="4/5"
        />
      </GridItem>

      <GridItem colSpan={4} colStart={8}>
        <Box css={{ mt: "32" }}>
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/a1811c6510/video-still-1.png/m/2000x1125/smart/filters:quality(75)"
            alt="Right"
            aspectRatio="4/5"
          />
        </Box>
      </GridItem>

      <GridItem colSpan={3} colStart={9}>
        <Box css={{ mt: "48" }}>
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/89c84d7bcc/video-still-2.png/m/2000x1125/smart/filters:quality(75)"
            alt="Small detail"
            aspectRatio="4/3"
          />
        </Box>
      </GridItem>

      <GridItem colSpan={12}>
        <Box css={{ mt: "80" }}>
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/075de8f14e/video-still-3.png/m/2000x1125/smart/filters:quality(75)"
            alt="Closing"
            aspectRatio="16/9"
          />
        </Box>
      </GridItem>

      <GridItem colSpan={8} colStart={3}>
        <Box css={{ mt: "40", mb: "20", textAlign: "center" }}>
          <Box
            css={{
              mb: "4",
              opacity: 0.5,
              fontSize: "xs",
              letterSpacing: "0.15em",
            }}
          >
            ꀷꏂ꓄ꋬꂑ꒒ꌗ
          </Box>
          <Box css={{ opacity: 0.7, fontSize: "sm", lineHeight: 2 }}>
            httpjpg × 2025 × Digital Portfolio
          </Box>
        </Box>
      </GridItem>

      <GridItem colSpan={9} colStart={2} css={{ mt: "24", mb: "16" }}>
        <Image
          src="https://a.storyblok.com/f/281211/5120x2880/a1811c6510/video-still-1.png/m/2000x1125/smart/filters:quality(75)"
          alt="Wide Shot"
          aspectRatio="21/9"
        />
      </GridItem>
    </Grid>
  ),
});

/** Brutalist overlapping layers, magazine-inspired. */
export const OverlappingLayout = meta.story({
  globals: { theme: "light" },
  args: {
    children: null,
    columns: 12,
    gap: 6,
  },
  render: (args) => (
    <Grid {...args} css={{ px: "8", py: "16", bg: "white" }}>
      <GridItem colSpan={11} colStart={1}>
        <Box css={{ position: "relative" }}>
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/a1811c6510/video-still-1.png/m/2000x1125/smart/filters:quality(75)"
            alt="Architecture hero"
            aspectRatio="21/9"
          />
          <Box
            css={{
              position: "absolute",
              right: "8",
              bottom: "-12",
              maxW: "500px",
              px: "12",
              py: "8",
              bg: "white",
              backdropFilter: "blur(8px)",
            }}
          >
            <Box
              css={{
                mb: "2",
                opacity: 0.5,
                fontSize: "xs",
                letterSpacing: "0.15em",
              }}
            >
              ⇝ᵣₑcꫀₙₜ / 2025
            </Box>
            <Headline level={1} css={{ m: 0, fontSize: "2.5rem", lineHeight: 1.1 }}>
              🎀 ୧ꔛꗃ˖ VISUAL IMPACT
            </Headline>
          </Box>
        </Box>
      </GridItem>

      <GridItem colSpan={5} colStart={2} css={{ mt: "24", pr: "8" }}>
        <Paragraph size="sm">
          ⋆.˚ ᡣ𐭩 Overlapping elements create depth and visual hierarchy. Strategic layering draws
          attention to key content ･ﾟ⋆
        </Paragraph>
      </GridItem>

      <GridItem colSpan={4} colStart={2} css={{ mt: "16" }}>
        <Image
          src="https://a.storyblok.com/f/281211/5120x2880/89c84d7bcc/video-still-2.png/m/2000x1125/smart/filters:quality(75)"
          alt="Minimal detail"
          aspectRatio="1/1"
        />
      </GridItem>

      <GridItem colSpan={5} colStart={6} css={{ mt: "8" }}>
        <Image
          src="https://a.storyblok.com/f/281211/5120x2880/075de8f14e/video-still-3.png/m/2000x1125/smart/filters:quality(75)"
          alt="Urban structure"
          aspectRatio="1/1"
        />
      </GridItem>

      <GridItem colSpan={4} colStart={8}>
        <Box
          css={{
            position: "relative",
            zIndex: 10,
            mt: "-16",
            p: "8",
            color: "white",
            bg: "#171717",
          }}
        >
          <Box
            css={{
              mb: "4",
              opacity: 0.7,
              fontSize: "xs",
              letterSpacing: "0.15em",
            }}
          >
            ꀷꏂ꓄ꋬꂑ꒒ꌗ
          </Box>
          <Box css={{ fontSize: "sm", lineHeight: 2 }}>
            ⋆.˚ Client: Studio XYZ
            <br />🎀 Year: 2025
            <br />
            ･ﾟ⋆ Type: Editorial
          </Box>
        </Box>
      </GridItem>

      <GridItem colSpan={10} colStart={2}>
        <Box style={{ marginTop: "4rem" }}>
          <Image
            src="https://a.storyblok.com/f/281211/2000x1500/bff231d512/2024_10_11_klosterkirche_nordshausen_time_this_wild_beast_in_the_jungle_0215.jpg/m/2000x1125/smart/filters:quality(75)"
            alt="Wide perspective"
            aspectRatio="16/9"
          />
        </Box>
      </GridItem>
    </Grid>
  ),
});

/** Auto-fit responsive gallery with real images. */
export const AutoFit = meta.story({
  args: {
    children: null,
    columns: "auto",
    gap: 6,
  },
  render: (args) => (
    <Grid {...args} css={{ p: "8" }}>
      {[
        "https://a.storyblok.com/f/281211/5120x2880/a1811c6510/video-still-1.png/m/2000x1125/smart/filters:quality(75)",
        "https://a.storyblok.com/f/281211/5120x2880/89c84d7bcc/video-still-2.png/m/2000x1125/smart/filters:quality(75)",
        "https://a.storyblok.com/f/281211/5120x2880/075de8f14e/video-still-3.png/m/2000x1125/smart/filters:quality(75)",
        "https://a.storyblok.com/f/281211/2000x1500/bff231d512/2024_10_11_klosterkirche_nordshausen_time_this_wild_beast_in_the_jungle_0215.jpg/m/2000x1125/smart/filters:quality(75)",
        "https://a.storyblok.com/f/281211/1500x2000/e04c56fe25/2024_10_11_klosterkirche_nordshausen_time_this_wild_beast_in_the_jungle_0225.jpg/m/2000x1125/smart/filters:quality(75)",
        "https://a.storyblok.com/f/281211/5120x2880/a1811c6510/video-still-1.png/m/2000x1125/smart/filters:quality(75)",
      ].map((src, i) => (
        <Box key={i}>
          <Image src={src} alt={`Gallery item ${i + 1}`} aspectRatio="1/1" />
        </Box>
      ))}
    </Grid>
  ),
});

/** Minimalist editorial grid with various spans. */
export const ComplexGrid = meta.story({
  globals: { theme: "light" },
  args: {
    children: null,
    columns: 12,
    gap: 6,
  },
  render: (args) => (
    <Grid {...args} css={{ p: "8", bg: "white" }}>
      <GridItem colSpan={7} colStart={1} rowSpan={2}>
        <Image
          src="https://a.storyblok.com/f/281211/1500x2000/e04c56fe25/2024_10_11_klosterkirche_nordshausen_time_this_wild_beast_in_the_jungle_0225.jpg/m/2000x1125/smart/filters:quality(75)"
          alt="Feature"
          aspectRatio="3/4"
          style={{ filter: "grayscale(100%)" }}
        />
      </GridItem>

      <GridItem colSpan={5} colStart={8}>
        <Box style={{ padding: "2rem", borderLeft: "4px solid black" }}>
          <Box
            style={{
              fontFamily: "monospace",
              fontSize: "0.75rem",
              marginBottom: "1rem",
              opacity: 0.5,
            }}
          >
            EDITORIAL / 2025
          </Box>
          <Headline level={2} style={{ fontSize: "2rem", lineHeight: 1.2 }}>
            Asymmetric Layouts
          </Headline>
          <Paragraph style={{ marginTop: "1rem", fontSize: "0.875rem" }}>
            Complex grids enable sophisticated editorial designs with varying column spans.
          </Paragraph>
        </Box>
      </GridItem>

      <GridItem colSpan={5} colStart={8}>
        <Image
          src="https://a.storyblok.com/f/281211/5120x2880/89c84d7bcc/video-still-2.png/m/2000x1125/smart/filters:quality(75)"
          alt="Detail 1"
          aspectRatio="16/9"
        />
      </GridItem>

      <GridItem colSpan="full">
        <Box style={{ marginTop: "2rem" }}>
          <Image
            src="https://a.storyblok.com/f/281211/5120x2880/075de8f14e/video-still-3.png/m/2000x1125/smart/filters:quality(75)"
            alt="Wide"
            aspectRatio="21/9"
          />
        </Box>
      </GridItem>
    </Grid>
  ),
});
