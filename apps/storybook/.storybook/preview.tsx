import { LazyMotionProvider } from "@httpjpg/ui";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/react-vite";
import { create } from "storybook/theming/create";

import "@httpjpg/tokens/dist/tokens.css";
import "@httpjpg/ui/styles.css";
import { setMockPathname } from "./next-navigation-mock";

const brutalistTheme = create({
  base: "light",

  brandTitle: "httpjpg",
  brandUrl: "https://httpjpg.com",

  fontBase: "Arial, Helvetica, sans-serif",
  fontCode: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",

  colorPrimary: "#000000",
  colorSecondary: "#000000",

  appBg: "#ffffff",
  appContentBg: "#ffffff",
  appBorderColor: "#000000",
  appBorderRadius: 0,

  textColor: "#000000",
  textInverseColor: "#ffffff",
  textMutedColor: "#666666",

  barTextColor: "#000000",
  barSelectedColor: "#000000",
  barBg: "#ffffff",

  inputBg: "#ffffff",
  inputBorder: "#000000",
  inputTextColor: "#000000",
  inputBorderRadius: 0,

  buttonBg: "#000000",
  buttonBorder: "#000000",
  booleanBg: "#ffffff",
  booleanSelectedBg: "#000000",
});

export default definePreview({
  globalTypes: {
    theme: {
      description: "Toggle pageBg / pageFg semantic tokens",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: [
          { value: "light", title: "● light", right: "☀" },
          { value: "dark", title: "○ dark", right: "🌙" },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      options: {
        white: { name: "white", value: "#ffffff" },
        black: { name: "black", value: "#000000" },
      },
    },
    viewport: {
      options: {
        mobile: {
          name: "Mobile",
          styles: { width: "390px", height: "844px" },
        },
      },
    },
    docs: {
      theme: brutalistTheme,
    },
  },
  decorators: [
    (Story, context) => {
      const theme = (context.globals.theme as "light" | "dark") ?? "light";
      setMockPathname((context.parameters.pathname as string | undefined) ?? "/");
      return (
        <LazyMotionProvider>
          <style>
            {`
              /* Storyblok docs UI only — never bleeds into story content. */
              .sbdocs,
              .sbdocs-content,
              .sbdocs-p,
              .docblock-argstable,
              .docblock-description {
                font-family: Arial, Helvetica, sans-serif;
              }
              .sbdocs-h1,
              .sbdocs-h2,
              .sbdocs-h3,
              .sbdocs-h4,
              .sbdocs-h5,
              .sbdocs-h6,
              .sbdocs-title {
                font-family: Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif;
              }
              [data-sb-theme="dark"] {
                background: #0a0a0a;
                color: #fafafa;
              }
              [data-sb-theme="light"] {
                background: #ffffff;
                color: #0a0a0a;
              }
            `}
          </style>
          <div data-sb-theme={theme} data-theme={theme === "dark" ? "dark" : undefined}>
            <Story />
          </div>
        </LazyMotionProvider>
      );
    },
  ],
  initialGlobals: {
    theme: "light",
    backgrounds: { value: "white" },
  },
  addons: [addonDocs()],
});
