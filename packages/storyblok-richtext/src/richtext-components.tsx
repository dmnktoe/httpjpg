import {
  Box,
  CopyrightLabel,
  Divider,
  Headline,
  isSafeHref,
  Link,
  ListItem,
  OrderedList,
  Paragraph,
  UnorderedList,
} from "@httpjpg/ui";
import type {
  StoryblokReactRichTextComponentMap,
  StoryblokReactRichTextProps,
} from "@storyblok/react";

type RichTextAlign = "left" | "center" | "right" | "justify";

function resolveTextAlign(value: unknown): RichTextAlign | undefined {
  if (value === "left" || value === "center" || value === "right" || value === "justify") {
    return value;
  }
  return undefined;
}

function ParagraphRenderer({ attrs, children }: StoryblokReactRichTextProps<"paragraph">) {
  return (
    <Paragraph spacing align={resolveTextAlign(attrs?.textAlign)}>
      {children}
    </Paragraph>
  );
}

function HeadingRenderer({ attrs, children }: StoryblokReactRichTextProps<"heading">) {
  const level = attrs?.level ?? 1;
  const headlineLevel = (level <= 4 ? level : 4) as 1 | 2 | 3 | 4;
  const tag = level > 4 ? (`h${level}` as "h5" | "h6") : undefined;
  return (
    <Headline
      level={headlineLevel}
      as={tag}
      marginTop="6"
      marginBottom="3"
      align={resolveTextAlign(attrs?.textAlign)}
    >
      {children}
    </Headline>
  );
}

function BulletListRenderer({ children }: StoryblokReactRichTextProps<"bullet_list">) {
  return <UnorderedList>{children}</UnorderedList>;
}

function OrderedListRenderer({ attrs, children }: StoryblokReactRichTextProps<"ordered_list">) {
  return <OrderedList start={attrs?.order ?? undefined}>{children}</OrderedList>;
}

function ListItemRenderer({ children }: StoryblokReactRichTextProps<"list_item">) {
  return <ListItem>{children}</ListItem>;
}

function BlockquoteRenderer({ children }: StoryblokReactRichTextProps<"blockquote">) {
  return (
    <Box
      as="blockquote"
      css={{
        my: "6",
        py: "2",
        pl: "4",
        color: "neutral.600",
        fontStyle: "italic",
        borderColor: "neutral.300",
        borderLeft: "4px solid",
      }}
    >
      {children}
    </Box>
  );
}

function HorizontalRuleRenderer(_props: StoryblokReactRichTextProps<"horizontal_rule">) {
  return <Divider variant="ascii" spacing="8" color="neutral.400" />;
}

function CodeBlockRenderer({ children }: StoryblokReactRichTextProps<"code_block">) {
  return (
    <Box
      as="pre"
      css={{
        my: "6",
        p: "4",
        color: "white",
        fontFamily: "mono",
        fontSize: "sm",
        bg: "neutral.900",
        borderRadius: "md",
        overflow: "auto",
      }}
    >
      {children}
    </Box>
  );
}

function ImageRenderer({ attrs }: StoryblokReactRichTextProps<"image">) {
  const src = attrs?.src ?? "";
  if (!src) {
    return null;
  }
  const alt = attrs?.alt ?? attrs?.meta_data?.alt ?? "";
  const title = attrs?.title ?? attrs?.meta_data?.title ?? undefined;
  const copyright = attrs?.copyright || attrs?.meta_data?.copyright || undefined;
  const source = attrs?.source || attrs?.meta_data?.source || undefined;
  const size = dimensionsFromSrc(src);

  return (
    <Box as="span" css={{ display: "block", my: "6" }}>
      <img
        src={src}
        alt={alt}
        title={title}
        loading="lazy"
        width={size?.width}
        height={size?.height}
        style={{
          display: "block",
          maxWidth: "100%",
          height: "auto",
        }}
      />
      {copyright || source ? (
        <CopyrightLabel text={copyright} source={source} position="below" />
      ) : null}
    </Box>
  );
}

function dimensionsFromSrc(src: string): { width: number; height: number } | undefined {
  const match = /\/(\d+)x(\d+)\//.exec(src);
  if (!match) {
    return undefined;
  }
  const width = Number(match[1]);
  const height = Number(match[2]);
  if (!width || !height) {
    return undefined;
  }
  return { width, height };
}

function EmojiRenderer({ attrs }: StoryblokReactRichTextProps<"emoji">) {
  const fallbackImage = attrs?.fallbackImage;
  const name = attrs?.name;
  const emoji = attrs?.emoji;
  if (fallbackImage) {
    return (
      <img
        src={fallbackImage}
        alt={name ?? emoji ?? ""}
        data-emoji={name}
        draggable={false}
        loading="lazy"
        style={{
          width: "1.25em",
          height: "1.25em",
          verticalAlign: "text-top",
          display: "inline-block",
        }}
      />
    );
  }
  return <>{emoji ?? null}</>;
}

function LinkRenderer({ attrs, children }: StoryblokReactRichTextProps<"link">) {
  const href = resolveLinkHref(attrs);
  if (!href || !isSafeHref(href)) {
    return <>{children}</>;
  }
  const target = attrs?.target === "_blank" || attrs?.target === "_self" ? attrs.target : undefined;
  const linkProps =
    target === "_blank"
      ? { target: "_blank" as const, rel: "noopener noreferrer" }
      : target === "_self"
        ? { target: "_self" as const }
        : {};
  return (
    <Link href={href} {...linkProps}>
      {children}
    </Link>
  );
}

function resolveLinkHref(attrs: StoryblokReactRichTextProps<"link">["attrs"]): string | undefined {
  const href = attrs?.href ?? undefined;
  if (href && attrs?.linktype === "email") {
    return `mailto:${href.replace(/^mailto:/, "")}`;
  }
  if (attrs?.linktype === "story" && attrs.anchor) {
    return `${href ?? ""}#${attrs.anchor}`;
  }
  return href;
}

function InlineCodeRenderer({ children }: StoryblokReactRichTextProps<"code">) {
  return (
    <Box
      as="code"
      css={{
        px: "1",
        py: "0.5",
        color: "pageFg",
        fontFamily: "mono",
        fontSize: "sm",
        bg: "neutral.100",
        borderRadius: "sm",
        _pageDark: {
          bg: "neutral.800",
        },
      }}
    >
      {children}
    </Box>
  );
}

export const richTextComponents: StoryblokReactRichTextComponentMap = {
  paragraph: ParagraphRenderer,
  heading: HeadingRenderer,
  bullet_list: BulletListRenderer,
  ordered_list: OrderedListRenderer,
  list_item: ListItemRenderer,
  blockquote: BlockquoteRenderer,
  horizontal_rule: HorizontalRuleRenderer,
  code_block: CodeBlockRenderer,
  image: ImageRenderer,
  emoji: EmojiRenderer,
  link: LinkRenderer,
  code: InlineCodeRenderer,
};
