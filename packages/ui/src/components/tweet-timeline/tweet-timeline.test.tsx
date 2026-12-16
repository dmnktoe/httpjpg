import { fireEvent, render, screen } from "@testing-library/react";

import { TweetTimeline, type TweetTimelinePost } from "./tweet-timeline";

const POSTS: TweetTimelinePost[] = [
  {
    id: "2",
    text: "kay one in der halbzeitpause #WM2026",
    href: "https://x.com/ganzaltersnack/status/2",
    createdAt: "2026-07-19T19:34:09.000Z",
    unread: true,
    quote: true,
  },
  {
    id: "1",
    text: "schwarz rot goldene marinade",
    href: "https://x.com/ganzaltersnack/status/1",
    createdAt: "2026-04-30T08:35:33.000Z",
    media: true,
  },
];

describe("TweetTimeline", () => {
  it("shows the profile and links to it", () => {
    const onProfileOpen = vi.fn();
    render(
      <TweetTimeline
        name="icon"
        handle="ganzaltersnack"
        profileHref="https://x.com/ganzaltersnack"
        followers={1284}
        posts={POSTS}
        onProfileOpen={onProfileOpen}
      />,
    );

    expect(screen.getAllByText("icon")).toHaveLength(3);
    expect(screen.getByText("1.3K followers")).toBeInTheDocument();
    const follow = screen.getByRole("link", { name: "Follow @ganzaltersnack on X" });
    expect(follow).toHaveAttribute("href", "https://x.com/ganzaltersnack");
    expect(follow).toHaveAttribute("target", "_blank");
    fireEvent.click(follow);
    expect(onProfileOpen).toHaveBeenCalledOnce();
  });

  it("links to no profile and names no handle before it knows them", () => {
    const { container } = render(<TweetTimeline name="X" posts={[]} loading />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByText(/^@/)).not.toBeInTheDocument();
    expect(container.querySelector("[data-tweet-list]")).toHaveAttribute("aria-label", "Posts");
  });

  it("lists the posts as links, marks the unread ones and counts them", () => {
    const onPostOpen = vi.fn();
    const { container } = render(
      <TweetTimeline
        name="icon"
        handle="ganzaltersnack"
        profileHref="https://x.com/ganzaltersnack"
        posts={POSTS}
        onPostOpen={onPostOpen}
      />,
    );

    const rows = container.querySelectorAll("[data-tweet]");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAttribute("href", "https://x.com/ganzaltersnack/status/2");
    expect(rows[0]).toHaveAttribute("data-unread");
    expect(rows[1]).not.toHaveAttribute("data-unread");
    expect(screen.getByText("Unread:")).toBeInTheDocument();
    expect(container.querySelector('[data-token="hashtag"]')?.textContent).toBe("#WM2026");
    expect(screen.getByText("❝ quote")).toBeInTheDocument();
    expect(screen.getByText("▣ media")).toBeInTheDocument();
    expect(screen.getByText("2 posts · 1 unread")).toBeInTheDocument();

    fireEvent.click(rows[1] as HTMLElement);
    expect(onPostOpen).toHaveBeenCalledWith(POSTS[1]);
  });

  it("says so while it loads and when there is nothing", () => {
    const { rerender } = render(<TweetTimeline name="X" posts={[]} loading />);
    expect(screen.getByText("Loading posts…")).toBeInTheDocument();
    expect(screen.getByText("Updating…")).toBeInTheDocument();

    rerender(<TweetTimeline name="X" posts={[]} />);
    expect(screen.getByText("No posts to show.")).toBeInTheDocument();
    expect(screen.getByText("Nothing new")).toBeInTheDocument();
  });

  it("draws the avatar, or a face without one", () => {
    const { container, rerender } = render(
      <TweetTimeline
        name="icon"
        handle="ganzaltersnack"
        profileHref="https://x.com/ganzaltersnack"
        avatarSrc="data:image/png;base64,AAAA"
        posts={POSTS}
      />,
    );
    expect(container.querySelectorAll("img")).toHaveLength(3);

    rerender(
      <TweetTimeline
        name="icon"
        handle="ganzaltersnack"
        profileHref="https://x.com/ganzaltersnack"
        posts={POSTS}
      />,
    );
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(screen.getAllByText("☺")).toHaveLength(3);
  });

  it("puts the bird on the bubble, chirping while something is unread", () => {
    const { container, rerender } = render(
      <TweetTimeline
        name="icon"
        handle="ganzaltersnack"
        profileHref="https://x.com/ganzaltersnack"
        posts={POSTS}
      />,
    );
    expect(container.querySelector("[data-tweet-perch]")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-tweet-bird]")).toHaveAttribute("data-chirping");

    rerender(
      <TweetTimeline
        name="icon"
        handle="ganzaltersnack"
        profileHref="https://x.com/ganzaltersnack"
        posts={POSTS.map((post) => ({ ...post, unread: false }))}
      />,
    );
    expect(container.querySelector("[data-tweet-bird]")).not.toHaveAttribute("data-chirping");
  });

  it("closes and minimizes through its gel buttons, and has none without handlers", () => {
    const onClose = vi.fn();
    const onMinimize = vi.fn();
    const { rerender } = render(
      <TweetTimeline
        name="icon"
        handle="ganzaltersnack"
        profileHref="https://x.com/ganzaltersnack"
        posts={POSTS}
        onClose={onClose}
        onMinimize={onMinimize}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Close the tweets window" }));
    fireEvent.click(screen.getByRole("button", { name: "Minimize the tweets window" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onMinimize).toHaveBeenCalledTimes(1);

    rerender(
      <TweetTimeline
        name="icon"
        handle="ganzaltersnack"
        profileHref="https://x.com/ganzaltersnack"
        posts={POSTS}
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });
});
