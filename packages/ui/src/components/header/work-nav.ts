import type { NavClickPayload, NavClickSource, WorkItem } from "./header";

export function workHref(work: WorkItem): string {
  return work.isExternal ? work.slug : `/work/${work.slug}`;
}

export function workClickPayload(work: WorkItem, source: NavClickSource): NavClickPayload {
  return {
    label: work.title,
    href: workHref(work),
    source,
    kind: "work",
    slug: work.slug,
    ...(work.isExternal ? { external: true } : {}),
  };
}
