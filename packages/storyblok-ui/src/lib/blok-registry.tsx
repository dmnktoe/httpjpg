import {
  defineStoryblokBlocks,
  type StoryblokBlockComponentProps,
  type StoryblokBlockData,
} from "@storyblok/react";
import type { ComponentType, ReactNode } from "react";

/**
 * A blok renderer as this package writes them: it reads the blok from `blok`, where
 * `@storyblok/react` 8 hands it over as `block`. `never` accepts every blok shape —
 * a renderer is only ever given the blok its CMS name stands for.
 */
export type SbBlokComponent = ComponentType<{ blok: never }>;

export interface SbBlokRegistry {
  /** CMS component name → renderer, e.g. `{ work_card: SbWorkCard }`. */
  components: Record<string, SbBlokComponent>;
  /** Rendered for a blok without a renderer; without one, such a blok renders nothing. */
  fallback?: SbBlokComponent;
}

export interface StoryblokBlockProps {
  block?: StoryblokBlockData;
}

let registered: ComponentType<StoryblokBlockProps> | undefined;

/**
 * The app owns the registry, the bloks in here render through it. Call it in every
 * module graph that renders bloks (server and client), as `storyblokInit` was; a
 * later call replaces the earlier registry.
 */
export function registerBloks({ components, fallback }: SbBlokRegistry): void {
  const entries = Object.entries(components).map(([name, component]) => [name, asBlock(component)]);
  const blocks = Object.fromEntries(entries);
  const fallbackBlock = fallback ? asBlock(fallback) : undefined;
  registered = defineStoryblokBlocks(() => ({
    components: blocks,
    fallback: fallbackBlock,
  })).StoryblokBlock;
}

/** Renders one blok through the registered renderers; nothing until `registerBloks` ran. */
export function StoryblokBlock({ block }: StoryblokBlockProps): ReactNode {
  const Registered = registered;
  return Registered ? <Registered block={block} /> : null;
}

/** `editable` is dropped: every `Sb*` spreads `editableAttrs(blok)` on its root itself. */
function asBlock(component: SbBlokComponent): ComponentType<StoryblokBlockComponentProps> {
  const Renderer = component as ComponentType<{ blok: StoryblokBlockData }>;
  function SbBlock({ block }: StoryblokBlockComponentProps) {
    return <Renderer blok={block} />;
  }
  SbBlock.displayName = component.displayName ?? component.name;
  return SbBlock;
}
