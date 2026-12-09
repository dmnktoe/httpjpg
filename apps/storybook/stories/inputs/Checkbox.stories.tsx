import { Checkbox } from "@httpjpg/ui";
import { useState } from "react";

import preview from "#.storybook/preview";

/** ASCII checkbox: `‹ ›` empty, `‹◆›` checked. Controlled — drive `checked`. */
const meta = preview.meta({
  title: "Inputs/Checkbox",
  component: Checkbox,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    checked: {
      control: "boolean",
      description: "Whether the checkbox is checked (controlled)",
    },
    label: {
      control: "text",
      description: "Inline label rendered to the right of the box",
      table: {
        type: { summary: "ReactNode" },
      },
    },
    marker: {
      control: "text",
      description: "Glyph painted between the brackets when checked",
      table: {
        defaultValue: { summary: "◆" },
      },
    },
    disabled: {
      control: "boolean",
      description: "Disables the checkbox",
      table: {
        defaultValue: { summary: "false" },
      },
    },
    required: {
      control: "boolean",
      description: "Marks the underlying input as required",
      table: {
        defaultValue: { summary: "false" },
      },
    },
  },
});

/** Wired to local state so the controls toggle it live. */
export const Basic = meta.story({
  args: {
    checked: false,
    label: "Join the tribe",
    disabled: false,
    required: false,
  },
  render: function BasicCheckbox(args) {
    const [checked, setChecked] = useState(args.checked);
    return <Checkbox {...args} checked={checked} onCheckedChange={setChecked} />;
  },
});

export const Checked = meta.story({
  args: { checked: true, label: "Checked" },
});

export const Unchecked = meta.story({
  args: { checked: false, label: "Unchecked" },
});

export const WithoutLabel = meta.story({
  args: { checked: true },
});

export const Disabled = meta.story({
  args: { checked: true, disabled: true, label: "Disabled (required)" },
});

export const CustomMarker = meta.story({
  args: { checked: true, label: "Custom marker", marker: "✦" },
});

export const AllStates = meta.story({
  args: { checked: false },
  render: () => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        alignItems: "flex-start",
      }}
    >
      <Checkbox checked={false} label="Unchecked" />
      <Checkbox checked label="Checked" />
      <Checkbox checked={false} disabled label="Disabled, unchecked" />
      <Checkbox checked disabled label="Disabled, checked" />
    </div>
  ),
});

export const Playground = meta.story({
  args: {
    checked: true,
    label: "Edit me in controls!",
    marker: "◆",
    disabled: false,
    required: false,
  },
  render: function PlaygroundCheckbox(args) {
    const [checked, setChecked] = useState(args.checked);
    return <Checkbox {...args} checked={checked} onCheckedChange={setChecked} />;
  },
});
