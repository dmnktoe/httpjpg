import type { NavClickPayload, NavClickSource, WorkItem } from "./header";

export type WorkNavVariant = "projects" | "websites";

export function workHref(work: WorkItem): string {
  return work.isExternal ? work.slug : `/work/${work.slug}`;
}

export function workClickPayload(
  work: WorkItem,
  variant: WorkNavVariant,
  source: NavClickSource,
): NavClickPayload {
  return {
    label: work.title,
    href: workHref(work),
    source,
    kind: "work",
    variant,
    slug: work.slug,
    ...(work.isExternal ? { external: true } : {}),
  };
}
