import { Box, NavLink } from "@httpjpg/ui";
import type { ReactNode } from "react";

import preview from "#.storybook/preview";

const meta = preview.meta({
  title: "Navigation/NavLink",
  component: NavLink,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Header work link. `projects` and `websites` variants add a decorative prefix; external URLs follow the same new-tab rules as `Link`.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: { type: "inline-radio" as const },
      options: ["projects", "websites"] as const,
      description: "Visual variant with decorative prefix",
      table: { defaultValue: { summary: "projects" } },
    },
    href: { control: "text", description: "Link destination" },
    children: { control: "text", description: "Link content (work title)" },
    isExternal: {
      control: "boolean",
      description: "Force external link behavior (auto-detected by default)",
    },
    showExternalIcon: {
      control: "boolean",
      description: "Show external link icon (↗) for external links",
    },
  },
});

/** Italic year prefix, mirroring how the Header renders recent work. */
function Year({ children }: { children: ReactNode }) {
  return (
    <Box as="span" css={{ fontStyle: "italic" }}>
      {children}{" "}
    </Box>
  );
}

/** Personal work link with decorative emoji prefix. */
export const Basic = meta.story({
  args: {
    variant: "projects",
    href: "/work/project-alpha",
    children: "Project Alpha - Photography Series",
  },
});

/** Personal work variant (default). */
export const Personal = meta.story({
  args: {
    variant: "projects",
    href: "/work/urban-exploration",
    children: "Urban Exploration 2024",
  },
});

/** Client work variant with a different decorative prefix. */
export const Client = meta.story({
  args: {
    variant: "websites",
    href: "/work/client-brand-design",
    children: "Brand Identity - Tech Startup",
  },
});

export const PersonalExternal = meta.story({
  args: {
    variant: "projects",
    href: "https://behance.net/project/example",
    children: "Featured on Behance",
  },
});

export const ClientExternal = meta.story({
  args: {
    variant: "websites",
    href: "https://dribbble.com/shots/example",
    children: "Dribbble Case Study",
  },
});

/** Long text overflow handling. */
export const LongText = meta.story({
  args: {
    variant: "projects",
    href: "/work/long-title",
    children:
      "This is a very long project title that will be truncated with ellipsis to maintain layout integrity",
  },
  decorators: [
    (Story) => (
      <Box css={{ maxW: "xs" }}>
        <Story />
      </Box>
    ),
  ],
});

export const CustomStyles = meta.story({
  args: {
    variant: "websites",
    href: "/work/premium-project",
    children: "Premium Client Project",
    css: {
      color: "purple.600",
      fontWeight: "bold",
      fontSize: "lg",
    },
  },
});

/** Storyblok integration example. */
export const StoryblokWork = meta.story({
  args: {
    variant: "projects",
    href: "",
    children: "Photography Exhibition 2024",
  },
});

/** Leading italic year, as the Header renders each recent-work link. */
export const WithYear = meta.story({
  render: () => (
    <Box css={{ display: "flex", flexDirection: "column", gap: "1", maxW: "md" }}>
      <NavLink variant="projects" href="/work/analog-series">
        <Year>2024</Year>
        Analog Photography Series
      </NavLink>
      <NavLink variant="websites" href="/work/shop-redesign">
        <Year>2023</Year>
        E-Commerce Redesign
      </NavLink>
    </Box>
  ),
});

/** Navigation list: personal work. */
export const ProjectsWorkList = meta.story({
  render: () => (
    <Box
      css={{
        display: "flex",
        flexDirection: "column",
        gap: "2",
        maxW: "md",
      }}
    >
      <NavLink variant="projects" href="/work/photo-series-1">
        <Year>2024</Year>
        Analog Photography Series
      </NavLink>
      <NavLink variant="projects" href="/work/digital-art">
        <Year>2023</Year>
        Digital Art Collection
      </NavLink>
      <NavLink variant="projects" href="/work/experimental">
        <Year>2022</Year>
        Experimental Film Project
      </NavLink>
      <NavLink variant="projects" href="https://instagram.com/example">
        Instagram Portfolio
      </NavLink>
    </Box>
  ),
});

/** Navigation list: client work. */
export const WebsitesWorkList = meta.story({
  render: () => (
    <Box
      css={{
        display: "flex",
        flexDirection: "column",
        gap: "2",
        maxW: "md",
      }}
    >
      <NavLink variant="websites" href="/work/brand-identity">
        <Year>2025</Year>
        Brand Identity Design
      </NavLink>
      <NavLink variant="websites" href="/work/web-design">
        <Year>2024</Year>
        E-Commerce Website
      </NavLink>
      <NavLink variant="websites" href="/work/campaign">
        <Year>2023</Year>
        Marketing Campaign
      </NavLink>
      <NavLink variant="websites" href="/work/packaging">
        Product Packaging
      </NavLink>
    </Box>
  ),
});

export const MixedNavigation = meta.story({
  render: () => (
    <Box
      css={{
        display: "flex",
        flexDirection: "column",
        gap: "4",
        maxW: "md",
      }}
    >
      <Box>
        <Box as="span" css={{ display: "block", mb: "2", fontWeight: "bold" }}>
          ⇝ᵣₑcꫀₙₜ TH1𝓃𝑔S
        </Box>
        <Box css={{ display: "flex", flexDirection: "column", gap: "1" }}>
          <NavLink variant="projects" href="/work/personal-1">
            <Year>2024</Year>
            Personal Project One
          </NavLink>
          <NavLink variant="projects" href="/work/personal-2">
            <Year>2023</Year>
            Personal Project Two
          </NavLink>
        </Box>
      </Box>

      <Box>
        <Box as="span" css={{ display: "block", mb: "2", fontWeight: "bold" }}>
          ⇝ᵣₑcꫀₙₜ 𝒞𝓁LI€NT
        </Box>
        <Box css={{ display: "flex", flexDirection: "column", gap: "1" }}>
          <NavLink variant="websites" href="/work/client-1">
            <Year>2025</Year>
            Client Project One
          </NavLink>
          <NavLink variant="websites" href="/work/client-2">
            <Year>2024</Year>
            Client Project Two
          </NavLink>
        </Box>
      </Box>
    </Box>
  ),
});
