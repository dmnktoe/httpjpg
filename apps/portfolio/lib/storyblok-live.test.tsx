import { createHash } from "node:crypto";

import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";

const { draftMode } = vi.hoisted(() => ({ draftMode: vi.fn() }));

vi.mock("@httpjpg/env", () => ({ env: { STORYBLOK_PREVIEW_TOKEN: "preview-token" } }));
vi.mock("next/headers", () => ({ draftMode }));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/lib/storyblok", () => ({}));
vi.mock("@httpjpg/storyblok-ui", () => ({
  StoryblokBlock: ({ block }: { block?: { component?: string } }) => (
    <div data-testid="blok">{block?.component}</div>
  ),
}));

import { renderLiveStory } from "./storyblok-live";

const story = { id: 1, content: { _uid: "1", component: "page", isDark: true } };

function signed(previewToken = "preview-token") {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const token = createHash("sha1").update(`4711:${previewToken}:${timestamp}`).digest("hex");
  return {
    "_storyblok_tk[space_id]": "4711",
    "_storyblok_tk[timestamp]": timestamp,
    "_storyblok_tk[token]": token,
  };
}

beforeEach(() => {
  draftMode.mockResolvedValue({ isEnabled: false });
  document.documentElement.removeAttribute("data-theme");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("renderLiveStory", () => {
  it("refuses a caller without draft mode or a signature", async () => {
    vi.stubEnv("NODE_ENV", "production");

    await expect(renderLiveStory({}, story as never)).rejects.toThrow(/draft mode/);
  });

  it("refuses a signature made with another token", async () => {
    vi.stubEnv("NODE_ENV", "production");

    await expect(renderLiveStory(signed("someone-elses"), story as never)).rejects.toThrow();
  });

  it("renders for draft mode", async () => {
    vi.stubEnv("NODE_ENV", "production");
    draftMode.mockResolvedValue({ isEnabled: true });

    render((await renderLiveStory({}, story as never)) as ReactElement);

    expect(screen.getByTestId("blok")).toHaveTextContent("page");
  });

  it("renders for a request Storyblok signed and syncs the page theme", async () => {
    vi.stubEnv("NODE_ENV", "production");

    render((await renderLiveStory(signed(), story as never)) as ReactElement);

    expect(screen.getByTestId("blok")).toHaveTextContent("page");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("renders nothing for a story without content", async () => {
    draftMode.mockResolvedValue({ isEnabled: true });

    expect(await renderLiveStory({}, { id: 1 } as never)).toBeNull();
  });
});
