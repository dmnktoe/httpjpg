import { Loading } from "@httpjpg/ui";

import preview from "#.storybook/preview";

const meta = preview.meta({
  title: "Inputs/Loading",
  component: Loading,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
});

/** Default rainbow loading text animation. */
export const Default = meta.story();
