import { render, screen } from "@testing-library/react";
import { memo } from "react";

interface TestBlok {
  _uid: string;
  component: string;
  text?: string;
  _editable?: string;
}

function Headline({ blok }: { blok: TestBlok }) {
  return <h2 data-testid="headline">{blok.text}</h2>;
}

const Missing = memo(function Missing({ blok }: { blok: TestBlok }) {
  return <p data-testid="missing">{blok.component}</p>;
});
Missing.displayName = "Missing";

async function loadRegistry() {
  return import("./blok-registry");
}

beforeEach(() => {
  vi.resetModules();
});

describe("StoryblokBlock", () => {
  it("renders nothing before bloks are registered", async () => {
    const { StoryblokBlock } = await loadRegistry();

    const { container } = render(
      <StoryblokBlock block={{ _uid: "1", component: "headline", text: "Hi" }} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("hands the block to the registered renderer as `blok`", async () => {
    const { registerBloks, StoryblokBlock } = await loadRegistry();
    registerBloks({ components: { headline: Headline } });

    render(<StoryblokBlock block={{ _uid: "1", component: "headline", text: "Hi" }} />);

    expect(screen.getByTestId("headline")).toHaveTextContent("Hi");
  });

  it("renders an unknown blok with the fallback", async () => {
    const { registerBloks, StoryblokBlock } = await loadRegistry();
    registerBloks({ components: { headline: Headline }, fallback: Missing });

    render(<StoryblokBlock block={{ _uid: "1", component: "teaser" }} />);

    expect(screen.getByTestId("missing")).toHaveTextContent("teaser");
  });

  it("renders an unknown blok as nothing without a fallback", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { registerBloks, StoryblokBlock } = await loadRegistry();
    registerBloks({ components: { headline: Headline } });

    const { container } = render(<StoryblokBlock block={{ _uid: "1", component: "teaser" }} />);

    expect(container).toBeEmptyDOMElement();
    warn.mockRestore();
  });

  it("replaces the registry on a later call", async () => {
    const { registerBloks, StoryblokBlock } = await loadRegistry();
    registerBloks({ components: {}, fallback: Missing });
    registerBloks({ components: { headline: Headline } });

    render(<StoryblokBlock block={{ _uid: "1", component: "headline", text: "Hi" }} />);

    expect(screen.getByTestId("headline")).toHaveTextContent("Hi");
  });
});
