import { Headline, Paragraph } from "@httpjpg/ui";
import { render, screen } from "@testing-library/react";

import { type ISbRichtext, renderStoryblokRichText } from "./richtext";

function doc(content: unknown[]): ISbRichtext {
  return { type: "doc", content } as unknown as ISbRichtext;
}

function renderDoc(content: unknown[]) {
  return render(<div data-testid="root">{renderStoryblokRichText(doc(content))}</div>);
}

function text(value: string, marks?: unknown[]) {
  return { type: "text", text: value, ...(marks ? { marks } : {}) };
}

type TextAlign = "left" | "center" | "right" | "justify";

function referenceParagraphClass(align?: TextAlign) {
  const { container } = render(
    <Paragraph spacing align={align}>
      aligned
    </Paragraph>,
  );
  return container.querySelector("p")?.className;
}

function referenceHeadlineClass(align?: TextAlign) {
  const { container } = render(
    <Headline level={2} marginTop="6" marginBottom="3" align={align}>
      aligned
    </Headline>,
  );
  return container.querySelector("h2")?.className;
}

function paragraphClassName(textAlign?: TextAlign) {
  const { container } = renderDoc([
    {
      type: "paragraph",
      ...(textAlign ? { attrs: { textAlign } } : {}),
      content: [text("aligned")],
    },
  ]);
  return container.querySelector("p")?.className;
}

function headingClassName(textAlign?: TextAlign) {
  const { container } = renderDoc([
    {
      type: "heading",
      attrs: { level: 2, ...(textAlign ? { textAlign } : {}) },
      content: [text("aligned")],
    },
  ]);
  return container.querySelector("h2")?.className;
}

describe("richTextComponents · text blocks", () => {
  it("renders a paragraph", () => {
    const { container } = renderDoc([{ type: "paragraph", content: [text("hello")] }]);
    expect(container.querySelector("p")).toHaveTextContent("hello");
  });

  it("applies paragraph text alignment from Storyblok attrs", () => {
    for (const align of ["center", "right", "justify"] as const) {
      expect(paragraphClassName(align)).toBe(referenceParagraphClass(align));
    }

    expect(paragraphClassName()).toBe(referenceParagraphClass("left"));
    expect(paragraphClassName("left")).toBe(referenceParagraphClass("left"));
  });

  it("ignores unknown paragraph text alignment values", () => {
    const { container: defaultContainer } = renderDoc([
      { type: "paragraph", content: [text("left")] },
    ]);
    const { container } = renderDoc([
      { type: "paragraph", attrs: { textAlign: "start" }, content: [text("invalid")] },
    ]);
    expect(container.querySelector("p")?.className).toBe(
      defaultContainer.querySelector("p")?.className,
    );
  });

  it("renders headings at the right level", () => {
    renderDoc([
      { type: "heading", attrs: { level: 1 }, content: [text("One")] },
      { type: "heading", attrs: { level: 2 }, content: [text("Two")] },
      { type: "heading", attrs: { level: 3 }, content: [text("Three")] },
      { type: "heading", attrs: { level: 4 }, content: [text("Four")] },
    ]);
    expect(screen.getByRole("heading", { level: 1, name: "One" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Two" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Three" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 4, name: "Four" })).toBeInTheDocument();
  });

  it("keeps the semantic tag for headings deeper than level 4", () => {
    renderDoc([{ type: "heading", attrs: { level: 5 }, content: [text("Five")] }]);
    expect(screen.getByRole("heading", { level: 5, name: "Five" })).toBeInTheDocument();
  });

  it("applies heading text alignment from Storyblok attrs", () => {
    for (const align of ["center", "right", "justify"] as const) {
      expect(headingClassName(align)).toBe(referenceHeadlineClass(align));
    }

    expect(headingClassName()).toBe(referenceHeadlineClass(undefined));
  });

  it("renders ordered and unordered lists with items", () => {
    const listItem = (value: string) => ({
      type: "list_item",
      content: [{ type: "paragraph", content: [text(value)] }],
    });
    const { container } = renderDoc([
      { type: "bullet_list", content: [listItem("bullet")] },
      { type: "ordered_list", content: [listItem("number")] },
    ]);
    expect(container.querySelector("ul")).toHaveTextContent("bullet");
    expect(container.querySelector("ol")).toHaveTextContent("number");
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });

  it("starts an ordered list at the number the editor gave it", () => {
    const { container } = renderDoc([
      {
        type: "ordered_list",
        attrs: { order: 3 },
        content: [
          { type: "list_item", content: [{ type: "paragraph", content: [text("third")] }] },
        ],
      },
    ]);
    const list = container.querySelector("ol");
    expect(list).toHaveAttribute("start", "3");
    expect(list?.style.counterReset).toBe("ordered-list 2");
  });

  it("renders a blockquote", () => {
    const { container } = renderDoc([
      { type: "blockquote", content: [{ type: "paragraph", content: [text("quoted")] }] },
    ]);
    expect(container.querySelector("blockquote")).toHaveTextContent("quoted");
  });

  it("renders a code block as a preformatted block", () => {
    const { container } = renderDoc([{ type: "code_block", content: [text("code body")] }]);
    expect(container.querySelector("pre")).toHaveTextContent("code body");
  });

  it("renders a divider for a horizontal rule", () => {
    const { getByTestId } = renderDoc([{ type: "horizontal_rule" }]);
    expect(getByTestId("root").firstChild).not.toBeNull();
  });
});

describe("richTextComponents · links", () => {
  it("renders an anchor with the given href", () => {
    renderDoc([
      {
        type: "paragraph",
        content: [text("About", [{ type: "link", attrs: { href: "/about" } }])],
      },
    ]);
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
  });

  it("adds rel=noopener noreferrer for target _blank", () => {
    renderDoc([
      {
        type: "paragraph",
        content: [
          text("ext", [{ type: "link", attrs: { href: "https://example.com", target: "_blank" } }]),
        ],
      },
    ]);
    expect(screen.getByRole("link", { name: "ext" })).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("drops links with an unsafe URI scheme but keeps their text", () => {
    renderDoc([
      {
        type: "paragraph",
        content: [text("click", [{ type: "link", attrs: { href: "javascript:alert(1)" } }])],
      },
    ]);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByTestId("root")).toHaveTextContent("click");
  });

  it("allows mailto links", () => {
    renderDoc([
      {
        type: "paragraph",
        content: [text("mail", [{ type: "link", attrs: { href: "mailto:hi@example.com" } }])],
      },
    ]);
    expect(screen.getByRole("link", { name: "mail" })).toHaveAttribute(
      "href",
      "mailto:hi@example.com",
    );
  });
});

describe("richTextComponents · Storyblok link types", () => {
  function hrefOf(attrs: Record<string, unknown>) {
    const { unmount } = renderDoc([
      { type: "paragraph", content: [text("linked", [{ type: "link", attrs }])] },
    ]);
    const href = screen.getByRole("link", { name: "linked" }).getAttribute("href");
    unmount();
    return href;
  }

  it("turns an email link into a mailto link", () => {
    expect(hrefOf({ href: "hi@example.com", linktype: "email" })).toBe("mailto:hi@example.com");
    expect(hrefOf({ href: "mailto:hi@example.com", linktype: "email" })).toBe(
      "mailto:hi@example.com",
    );
  });

  it("keeps the anchor of a story link", () => {
    expect(hrefOf({ href: "/cv", linktype: "story", anchor: "education" })).toBe("/cv#education");
    expect(hrefOf({ href: "/cv", linktype: "story", anchor: null })).toBe("/cv");
  });
});

describe("richTextComponents · code", () => {
  it("styles inline code without leaking marker attributes", () => {
    const { container } = renderDoc([
      { type: "paragraph", content: [text("inline", [{ type: "code" }])] },
    ]);
    const code = container.querySelector("code");
    expect(code).toHaveTextContent("inline");
    expect(code).not.toHaveAttribute("data-inline-code");
    expect(code?.className).toBeTruthy();
  });
});

describe("richTextComponents · images", () => {
  it("renders an emoji inline with the data-emoji attribute", () => {
    const { container } = renderDoc([
      {
        type: "paragraph",
        content: [
          { type: "emoji", attrs: { name: "smile", emoji: ":)", fallbackImage: "/smile.png" } },
        ],
      },
    ]);
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("data-emoji", "smile");
    expect(img).toHaveAttribute("src", "/smile.png");
    expect(img).toHaveAttribute("draggable", "false");
  });

  it("renders a regular image as a responsive block img at natural ratio", () => {
    renderDoc([{ type: "image", attrs: { src: "/photo.jpg", alt: "a photo" } }]);
    const img = screen.getByAltText("a photo");
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveStyle({ display: "block", maxWidth: "100%", height: "auto" });
    expect(img).not.toHaveStyle({ objectFit: "cover" });
  });

  it("keeps images inside a paragraph as phrasing content (no div nested in p)", () => {
    const { container } = renderDoc([
      {
        type: "paragraph",
        content: [
          { type: "image", attrs: { src: "https://img.shields.io/badge/x", alt: "badge" } },
          { type: "image", attrs: { src: "/screenshot.png", alt: "shot" } },
        ],
      },
    ]);
    const paragraph = container.querySelector("p");
    expect(paragraph).not.toBeNull();
    expect(paragraph?.querySelector("div")).toBeNull();
    expect(paragraph?.querySelectorAll("img")).toHaveLength(2);
  });

  it("reads intrinsic size from a Storyblok asset URL so the slot is reserved", () => {
    renderDoc([
      {
        type: "image",
        attrs: {
          src: "https://a.storyblok.com/f/12345/1920x1080/abcdef/photo.jpg",
          alt: "sized",
        },
      },
    ]);
    const img = screen.getByAltText("sized");
    expect(img).toHaveAttribute("width", "1920");
    expect(img).toHaveAttribute("height", "1080");
  });

  it("leaves width and height off when the URL has no embedded size", () => {
    renderDoc([{ type: "image", attrs: { src: "/photo.jpg", alt: "plain" } }]);
    const img = screen.getByAltText("plain");
    expect(img).not.toHaveAttribute("width");
    expect(img).not.toHaveAttribute("height");
  });

  it("renders copyright below a richtext image without introducing a div", () => {
    const { container } = renderDoc([
      {
        type: "paragraph",
        content: [
          {
            type: "image",
            attrs: {
              src: "/photo.jpg",
              alt: "credited",
              copyright: "Studio",
            },
          },
        ],
      },
    ]);
    const paragraph = container.querySelector("p");
    expect(paragraph?.querySelector("div")).toBeNull();
    expect(screen.getByText("© Studio")).toBeInTheDocument();
  });

  it("reads copyright from meta_data when the top-level field is missing", () => {
    renderDoc([
      {
        type: "image",
        attrs: {
          src: "/photo.jpg",
          alt: "meta",
          meta_data: { copyright: "From meta" },
        },
      },
    ]);
    expect(screen.getByText("© From meta")).toBeInTheDocument();
  });

  it("renders the asset source below the copyright", () => {
    renderDoc([
      {
        type: "image",
        attrs: {
          src: "/photo.jpg",
          alt: "sourced",
          copyright: "Studio",
          source: "flickr.com/x",
        },
      },
    ]);
    expect(screen.getByText("© Studio")).toBeInTheDocument();
    expect(screen.getByText("flickr.com/x")).toBeInTheDocument();
  });

  it("covers remaining image, heading, emoji and link edges", () => {
    const { container: emptyImage } = renderDoc([{ type: "image", attrs: {} }]);
    expect(emptyImage.querySelector("img")).toBeNull();

    renderDoc([
      { type: "heading", content: [text("Default")] },
      {
        type: "heading",
        attrs: { level: 6, textAlign: "start" },
        content: [text("Six")],
      },
      {
        type: "image",
        attrs: {
          src: "https://a.storyblok.com/f/1/0x0/abc/zero.jpg",
          meta_data: { alt: "meta-alt", title: "meta-title", source: "meta-source" },
        },
      },
      {
        type: "paragraph",
        content: [
          { type: "emoji", attrs: { emoji: "✦" } },
          { type: "emoji", attrs: { name: "spark" } },
          {
            type: "link",
            attrs: { href: "/about", target: "_self" },
            content: [text("self")],
          },
          {
            type: "link",
            attrs: { href: "javascript:alert(1)" },
            content: [text("unsafe")],
          },
        ],
      },
    ]);

    expect(screen.getByRole("heading", { level: 1, name: "Default" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 6, name: "Six" })).toBeInTheDocument();
    expect(screen.getByAltText("meta-alt")).not.toHaveAttribute("width");
    expect(screen.getByRole("link", { name: "self" })).toHaveAttribute("target", "_self");
    expect(screen.queryByRole("link", { name: "unsafe" })).toBeNull();
    expect(screen.getByText(/unsafe/)).toBeInTheDocument();
  });
});
