import { isValidElement, type ReactElement } from "react";

const { renderLiveStory } = vi.hoisted(() => ({ renderLiveStory: vi.fn() }));

vi.mock("@/lib/storyblok-live", () => ({ renderLiveStory }));

import { StoryblokPreview } from "@storyblok/react/rsc";

import { StoryblokLive } from "./storyblok-live";

const story = { id: 7, content: { _uid: "1", component: "page" } } as never;
const signature = {
  "_storyblok_tk[space_id]": "4711",
  "_storyblok_tk[timestamp]": "1",
  "_storyblok_tk[token]": "abc",
};

function preview(element: ReactElement) {
  expect(isValidElement(element)).toBe(true);
  expect(element.type).toBe(StoryblokPreview);
  return element.props as {
    story: unknown;
    renderContent: (story: unknown) => Promise<unknown>;
    bridgeOptions: { resolveRelations: string[] };
  };
}

describe("StoryblokLive", () => {
  it("hands the story to StoryblokPreview with the relations it was read with", () => {
    const props = preview(
      StoryblokLive({ story, search: {}, relations: ["work_list.work"] }) as ReactElement,
    );

    expect(props.story).toBe(story);
    expect(props.bridgeOptions).toEqual({ resolveRelations: ["work_list.work"] });
  });

  it("binds only the request's signature to the action", async () => {
    const props = preview(
      StoryblokLive({
        story,
        search: { ...signature, _storyblok: "1", _storyblok_lang: "de" },
        relations: [],
      }) as ReactElement,
    );

    await props.renderContent(story);

    expect(renderLiveStory).toHaveBeenCalledWith(signature, story);
  });
});
