interface MockBlok {
  component?: string;
  isDark?: boolean;
}

interface MockStoryblokBlockProps {
  block?: MockBlok;
}

function MockStoryblokBlock({ block }: MockStoryblokBlockProps) {
  return <div data-testid="blok">{block?.component}</div>;
}

const { useStoryblokState } = vi.hoisted(() => ({ useStoryblokState: vi.fn() }));

vi.mock("@storyblok/react", () => ({ useStoryblokState }));
vi.mock("@httpjpg/storyblok-ui", () => ({ StoryblokBlock: MockStoryblokBlock }));

import type { Story } from "@storyblok/react";
import { render, screen, waitFor } from "@testing-library/react";

import { StoryblokLive } from "./storyblok-live";

const story = { content: { component: "page" } } as unknown as Story;

beforeEach(() => {
  vi.clearAllMocks();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.removeAttribute("data-work-accent");
  document.documentElement.removeAttribute("data-page-scale");
  document.documentElement.removeAttribute("style");
});

describe("StoryblokLive", () => {
  it("renders nothing while the bridge state has no story", () => {
    useStoryblokState.mockReturnValue(undefined);

    const { container } = render(<StoryblokLive story={story} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when the story has no content", () => {
    useStoryblokState.mockReturnValue({});

    const { container } = render(<StoryblokLive story={story} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders the live story and syncs the light theme after mount", async () => {
    useStoryblokState.mockReturnValue({ content: { component: "page" } });

    render(<StoryblokLive story={story} />);

    await waitFor(() => {
      expect(screen.getByTestId("blok")).toHaveTextContent("page");
    });
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("syncs the work accent on a work story", async () => {
    useStoryblokState.mockReturnValue({
      content: { component: "work", accentColor: "#ec6839" },
    });

    render(<StoryblokLive story={story} />);

    await waitFor(() => {
      expect(screen.getByTestId("blok")).toHaveTextContent("work");
    });
    expect(document.documentElement.dataset.workAccent).toBe("#EC6839");
  });

  it("scales a work story that opted in, live", async () => {
    useStoryblokState.mockReturnValue({
      content: { component: "work", scaleWithViewport: true, designWidth: 1600 },
    });

    render(<StoryblokLive story={story} />);

    await waitFor(() => {
      expect(document.documentElement.dataset.pageScale).toBe("");
    });
    expect(document.documentElement.style.getPropertyValue("--page-scale-desktop")).toBe("1vw");
  });

  it("leaves a page story unscaled even with leftover fields", async () => {
    useStoryblokState.mockReturnValue({
      content: { component: "page", scaleWithViewport: true },
    });

    render(<StoryblokLive story={story} />);

    await waitFor(() => {
      expect(screen.getByTestId("blok")).toHaveTextContent("page");
    });
    expect(document.documentElement.dataset.pageScale).toBeUndefined();
  });

  it("syncs the dark theme for dark stories", async () => {
    useStoryblokState.mockReturnValue({ content: { component: "page", isDark: true } });

    render(<StoryblokLive story={story} />);

    await waitFor(() => {
      expect(screen.getByTestId("blok")).toHaveTextContent("page");
    });
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
