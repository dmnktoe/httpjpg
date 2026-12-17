import { render, screen } from "@testing-library/react";
import { beforeEach, vi } from "vitest";

vi.mock("@/components/ui/site-locale-sync", () => ({
  SiteLocaleSync: () => <span data-testid="site-locale-sync" />,
}));

vi.mock("@/lib/queries/feed", () => ({
  getFeedPage: vi.fn(),
}));

vi.mock("@httpjpg/env", () => ({ env: { NEXT_PUBLIC_APP_URL: "https://httpjpg.test/" } }));

vi.mock("@/lib/queries/config", () => ({
  getAuthor: vi.fn(),
  getSiteConfig: vi.fn(async () => ({ name: "httpjpg" })),
  getSocialProfiles: vi.fn(async () => ["https://github.com/httpjpg"]),
}));

vi.mock("@/components/ui/feed-stream", () => ({
  FeedStream: ({ initial }: { initial: { posts: unknown[] } }) => (
    <div data-testid="stream">{initial.posts.length} posts</div>
  ),
}));

import { getAuthor } from "@/lib/queries/config";
import { getFeedPage } from "@/lib/queries/feed";

import FeedPage, { instant, metadata } from "./page";

function feed(caption?: string) {
  return {
    posts: [
      {
        id: "a",
        href: "/feed/a",
        content: {
          _uid: "a",
          component: "post",
          caption,
          date: "2026-11-30 14:05",
          images: [
            { _uid: "i", component: "post_image", image: { filename: "https://a.test/1.jpg" } },
            { _uid: "j", component: "post_image", image: { filename: "https://a.test/2.jpg" } },
          ],
        },
      },
    ],
    page: 1,
    hasMore: true,
    total: 14,
  } as never;
}

beforeEach(() => {
  document.documentElement.removeAttribute("data-theme");
  vi.mocked(getFeedPage).mockResolvedValue(feed("harbour dump"));
  vi.mocked(getAuthor).mockResolvedValue({ name: "httpjpg", avatar: "/me.jpg" });
});

describe("FeedPage", () => {
  it("renders the first page of the feed under its heading", async () => {
    render(await FeedPage());

    expect(getFeedPage).toHaveBeenCalledWith(1);
    expect(screen.getByRole("heading", { level: 1, name: /feed/ })).toHaveTextContent("httpgr▲m");
    expect(screen.getByRole("link", { name: /home/ })).toHaveAttribute("href", "/");
    expect(screen.getByTestId("stream")).toHaveTextContent("1 posts");
  });

  it("introduces the author with every post counted", async () => {
    const { container } = render(await FeedPage());

    expect(screen.getByText("httpjpg", { selector: "p" })).toBeInTheDocument();
    expect(container.querySelector("[data-feed-profile-photo] img")).toHaveAttribute(
      "src",
      "/me.jpg",
    );
    expect(screen.getAllByRole("definition")[0]).toHaveTextContent("14");
  });

  it("leaves the profile out without an author", async () => {
    vi.mocked(getAuthor).mockResolvedValue(null);

    const { container } = render(await FeedPage());

    expect(container.querySelector("[data-feed-profile-photo]")).toBeNull();
  });

  it("runs the captions past in a strip, when there are any", async () => {
    const withCaption = render(await FeedPage());
    expect(withCaption.container).toHaveTextContent("⋆ harbour dump");
    withCaption.unmount();

    vi.mocked(getFeedPage).mockResolvedValue(feed());
    const without = render(await FeedPage());
    expect(without.container).not.toHaveTextContent("⋆ ");
  });

  it("resets the theme to light", async () => {
    document.documentElement.dataset.theme = "dark";

    render(await FeedPage());

    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("restates the site locale", async () => {
    render(await FeedPage());

    expect(screen.getByTestId("site-locale-sync")).toBeInTheDocument();
  });

  it("describes the feed as the author's profile with the newest posts", async () => {
    const { container } = render(await FeedPage());

    const script = container.querySelector('script[type="application/ld+json"]');
    const graph = JSON.parse(script?.textContent ?? "{}")["@graph"];
    const profile = graph.find((node: { "@type": string }) => node["@type"] === "ProfilePage");

    expect(profile).toMatchObject({
      url: "https://httpjpg.test/feed",
      mainEntity: {
        "@id": "https://httpjpg.test/#person",
        name: "httpjpg",
        image: "/me.jpg",
        sameAs: ["https://github.com/httpjpg"],
        agentInteractionStatistic: { userInteractionCount: 14 },
      },
      hasPart: [
        {
          "@type": "SocialMediaPosting",
          url: "https://httpjpg.test/feed/a",
          headline: "harbour dump",
          datePublished: "2026-11-30T14:05:00.000Z",
          author: { "@id": "https://httpjpg.test/#person" },
          image: [{ contentUrl: "https://a.test/1.jpg" }],
        },
      ],
    });
  });

  it("is canonical at /feed and blocks like the root layout", () => {
    expect(metadata.alternates).toEqual({ canonical: "/feed" });
    expect(metadata.title).toBe("feed");
    expect(instant).toBe(false);
  });
});
