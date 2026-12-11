import { clearConsent, CookieCenter, setConsent } from "@httpjpg/consent";
import type { ConsentState } from "@httpjpg/consent";
import { Box, Container, Headline, Paragraph } from "@httpjpg/ui";
import { fn } from "storybook/test";

import preview from "#.storybook/preview";

const PREVIOUS_CONSENT: ConsentState = {
  analytics: true,
  monitoring: true,
  preferences: true,
  media: false,
};

const meta = preview.meta({
  title: "Widgets/CookieCenter",
  component: CookieCenter,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Inline preference manager for the cookie policy page. Analytics is opt-out; vendor rows link to cookiedatabase.org when catalogued.",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    onSave: fn(),
  },
});

interface CookieCenterDemoProps {
  onSave?: (consent: ConsentState) => void;
}

function CookieCenterDemo({ onSave }: CookieCenterDemoProps) {
  return (
    <Container size="md">
      <Headline level={2}>Cookie center</Headline>
      <Paragraph spacing>
        The inline preference manager embedded on the Cookie Policy page. Choices persist to the
        consent cookie and take effect immediately — saves are logged in the Actions panel.
      </Paragraph>
      <Box css={{ mt: "4" }}>
        <CookieCenter onSave={onSave} />
      </Box>
    </Container>
  );
}

export const Default = meta.story({
  async beforeEach() {
    clearConsent();
  },
  render: (args) => <CookieCenterDemo {...args} />,
});

export const PreviouslyConsented = meta.story({
  async beforeEach() {
    clearConsent();
    setConsent(PREVIOUS_CONSENT);
  },
  render: (args) => <CookieCenterDemo {...args} />,
});
