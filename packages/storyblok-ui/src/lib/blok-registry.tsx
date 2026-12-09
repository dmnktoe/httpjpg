import {
  defineStoryblokBlocks,
  type StoryblokBlockComponentProps,
  type StoryblokBlockData,
} from "@storyblok/react";
import type { ComponentType, ReactNode } from "react";

// v8 passes `block`, the renderers read `blok`; `never` accepts every blok shape.
export type SbBlokComponent = ComponentType<{ blok: never }>;

export interface SbBlokRegistry {
  components: Record<string, SbBlokComponent>;
  fallback?: SbBlokComponent;
}

export interface StoryblokBlockProps {
  block?: StoryblokBlockData;
}

let registered: ComponentType<StoryblokBlockProps> | undefined;

export function registerBloks({ components, fallback }: SbBlokRegistry): void {
  const entries = Object.entries(components).map(([name, component]) => [name, asBlock(component)]);
  const blocks = Object.fromEntries(entries);
  const fallbackBlock = fallback ? asBlock(fallback) : undefined;
  registered = defineStoryblokBlocks(() => ({
    components: blocks,
    fallback: fallbackBlock,
  })).StoryblokBlock;
}

export function StoryblokBlock({ block }: StoryblokBlockProps): ReactNode {
  const Registered = registered;
  return Registered ? <Registered block={block} /> : null;
}

// Every `Sb*` spreads `editableAttrs(blok)` itself, so `editable` is dropped.
function asBlock(component: SbBlokComponent): ComponentType<StoryblokBlockComponentProps> {
  const Renderer = component as ComponentType<{ blok: StoryblokBlockData }>;
  function SbBlock({ block }: StoryblokBlockComponentProps) {
    return <Renderer blok={block} />;
  }
  SbBlock.displayName = component.displayName ?? component.name;
  return SbBlock;
}
