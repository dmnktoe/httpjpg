import { CMS_OPTIONS } from "@httpjpg/storyblok-utils";
import {
  borderRadius,
  colors,
  opacity,
  shadows,
  sizes,
  spacing,
  transitions,
  typography,
  zIndex,
} from "@httpjpg/tokens";
import { defineConfig } from "@pandacss/dev";

import { hexToRgba, linearGradient } from "./panda.helpers";
import { buttonRecipe } from "./src/components/button/button.recipe";
import { headlineRecipe } from "./src/components/headline/headline.recipe";
import { navLinkRecipe } from "./src/components/nav-link/nav-link.recipe";
import { paragraphRecipe } from "./src/components/paragraph/paragraph.recipe";

const pandaCliProduction = process.env.PANDA_PRODUCTION === "1";

function toPandaTokens<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "object" && !Array.isArray(value) && value !== null) {
      result[key] = toPandaTokens(value);
    } else {
      result[key] = { value };
    }
  }
  return result;
}

export default defineConfig({
  preflight: true,

  include: [
    "./src/**/*.{ts,tsx,js,jsx}",
    "../../apps/storybook/stories/**/*.{ts,tsx}",
    "../../apps/portfolio/app/**/*.{ts,tsx}",
    "../../apps/portfolio/components/**/*.{ts,tsx}",
    "../../apps/studio/app/**/*.{ts,tsx}",
    "../../apps/studio/components/**/*.{ts,tsx}",
    "../../packages/consent/src/**/*.{ts,tsx}",
    "../../packages/storyblok-richtext/src/**/*.{ts,tsx}",
    "../../packages/storyblok-ui/src/**/*.{ts,tsx}",
  ],

  exclude: ["./node_modules/**", "./styled-system/**", "./.next/**", "./dist/**", "./.turbo/**"],

  /** Finite CMS enums only; open scales keep a fixed class and pass the value as a variable. */
  staticCss: {
    css: [
      {
        // Alignment is the only enum a component sets per breakpoint.
        conditions: ["md", "lg"],
        properties: {
          textAlign: CMS_OPTIONS.textAlign,
          alignItems: CMS_OPTIONS.alignItems,
          alignSelf: CMS_OPTIONS.alignItems,
          justifyItems: CMS_OPTIONS.justifyItems,
          justifySelf: CMS_OPTIONS.justifyItems,
          justifyContent: CMS_OPTIONS.justifyContent,
          flexDirection: ["row", "column"],
          flexWrap: ["wrap", "nowrap"],
        },
      },
      {
        properties: {
          color: CMS_OPTIONS.colors,
          backgroundColor: CMS_OPTIONS.colors,
          borderColor: CMS_OPTIONS.colors,
          fontSize: CMS_OPTIONS.fontSize,
          fontWeight: CMS_OPTIONS.fontWeight,
          fontFamily: CMS_OPTIONS.fontFamily,
          borderTopStyle: ["solid", "dashed", "dotted"],
          borderBottomStyle: ["solid", "dashed", "dotted"],
          borderRadius: Object.keys(borderRadius),
          filter: ["blur(5px)", "blur(8px)", "grayscale(0.5)"],
          background: [
            hexToRgba(colors.primary[500], 0.9),
            hexToRgba(colors.primary[600], 0.95),
            linearGradient("135deg", [
              { hex: colors.accent[400], alpha: 0.9, position: "0%" },
              { hex: colors.accent[600], alpha: 0.9, position: "100%" },
            ]),
            linearGradient("135deg", [
              { hex: colors.accent[400], alpha: 0.95, position: "0%" },
              { hex: colors.accent[600], alpha: 0.95, position: "100%" },
            ]),
            hexToRgba(colors.primary[500], 0.4),
            hexToRgba(colors.primary[600], 0.5),
            hexToRgba(colors.neutral[500], 0.3),
          ],
        },
      },
    ],
  },

  conditions: {
    extend: {
      sm: "@media (min-width: 640px)",
      md: "@media (min-width: 768px)",
      lg: "@media (min-width: 1024px)",
      xl: "@media (min-width: 1280px)",
      "2xl": "@media (min-width: 1536px)",
      dark: "@media (prefers-color-scheme: dark)",
      light: "@media (prefers-color-scheme: light)",
      pageDark: "[data-theme=dark] &",
      hover: "&:is(:hover, [data-hover])",
      focus: "&:is(:focus, [data-focus])",
      focusVisible: "&:is(:focus-visible, [data-focus-visible])",
      active: "&:is(:active, [data-active])",
      disabled: "&:is(:disabled, [data-disabled])",
      motionReduce: "@media (prefers-reduced-motion: reduce)",
      motionSafe: "@media (prefers-reduced-motion: no-preference)",
    },
  },

  globalCss: {
    "*, *::before, *::after": { boxSizing: "border-box" },
    html: {
      lineHeight: 1.5,
      WebkitFontSmoothing: "antialiased",
      MozOsxFontSmoothing: "grayscale",
      WebkitTextSizeAdjust: "100%",
    },
    body: {
      fontFamily: "sans",
      fontSize: "sm",
      bg: "pageBg",
      color: "pageFg",
    },
    "img, picture, video, canvas, svg": { display: "block", maxWidth: "100%" },
    "img[data-emoji]": { display: "inline", verticalAlign: "text-top" },
    "input, button, textarea, select": { font: "inherit" },
    "p, h1, h2, h3, h4, h5, h6": { overflowWrap: "break-word" },
    "header a, header button": { pointerEvents: "auto" },
    "::selection": { bg: "accent.300", color: "black", textShadow: "none" },
    "::-moz-selection": { bg: "accent.300", color: "black", textShadow: "none" },
  },

  theme: {
    extend: {
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        rainbow: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        asciiPulse: {
          "0%, 100%": { opacity: "0.2" },
          "50%": { opacity: "0.55" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(2px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        caretBlink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        spin: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        throbber: {
          "0%": { maskPosition: "0% 0" },
          "100%": { maskPosition: "100% 0" },
        },
        flapDown: {
          "0%": { transform: "rotateX(-75deg)", filter: "brightness(0.55)" },
          "100%": { transform: "rotateX(0deg)", filter: "brightness(1)" },
        },
        buddyBuzz: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "10%, 50%, 90%": { transform: "translate(-0.25rem, 0.0625rem)" },
          "30%, 70%": { transform: "translate(0.25rem, -0.0625rem)" },
        },
      },
      tokens: {
        colors: toPandaTokens(colors),
        fonts: {
          sans: { value: typography.fontFamily.sans.join(", ") },
          headline: { value: typography.fontFamily.headline.join(", ") },
          accent: { value: typography.fontFamily.accent.join(", ") },
          mono: { value: typography.fontFamily.mono.join(", ") },
        },
        fontSizes: toPandaTokens(typography.fontSize),
        fontWeights: toPandaTokens(typography.fontWeight),
        letterSpacings: toPandaTokens(typography.letterSpacing),
        lineHeights: toPandaTokens(typography.lineHeight),
        spacing: toPandaTokens(spacing),
        radii: toPandaTokens(borderRadius),
        shadows: toPandaTokens(shadows),
        opacity: toPandaTokens(opacity),
        sizes: toPandaTokens(sizes),
        zIndex: toPandaTokens(zIndex),
        durations: toPandaTokens(transitions.duration),
        easings: toPandaTokens(transitions.easing),
      },
      semanticTokens: {
        colors: {
          pageBg: {
            value: { base: "{colors.white}", _pageDark: "{colors.black}" },
          },
          pageFg: {
            value: { base: "{colors.black}", _pageDark: "{colors.white}" },
          },
          pageMuted: {
            value: { base: "{colors.neutral.700}", _pageDark: "{colors.neutral.300}" },
          },
          pageBorder: {
            value: { base: "{colors.neutral.300}", _pageDark: "{colors.neutral.700}" },
          },
        },
      },
      breakpoints: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1536px",
      },
      recipes: {
        button: buttonRecipe,
        headline: headlineRecipe,
        navLink: navLinkRecipe,
        paragraph: paragraphRecipe,
      },
    },
  },

  outdir: "styled-system",
  /** `jpg-d_flex`, `--jpg-colors-black`. Never hand-write `var(--jpg-*)`: production hashes it. */
  prefix: "jpg",
  jsxFramework: "react",
  minify: pandaCliProduction,
  hash: pandaCliProduction,
  optimize: true,
  logLevel: process.env.NODE_ENV === "development" ? "debug" : "info",
  strictTokens: false,
  strictPropertyValues: false,
  shorthands: true,
  emitPackage: false,

  utilities: {
    extend: {
      truncate: {
        className: "truncate",
        values: { type: "boolean" },
        transform: (value) =>
          value
            ? {
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }
            : {},
      },
      lineClamp: {
        className: "line-clamp",
        values: { type: "number" },
        transform: (value) => ({
          display: "-webkit-box",
          WebkitLineClamp: String(value),
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }),
      },
    },
  },

  patterns: { extend: {} },

  importMap: [
    {
      css: "@httpjpg/ui/css",
      recipes: "@httpjpg/ui/recipes",
      patterns: "@httpjpg/ui/patterns",
      jsx: "@httpjpg/ui/jsx",
    },
    "styled-system",
  ],
});
