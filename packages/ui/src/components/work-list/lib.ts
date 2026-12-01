import type { WorkCardProps } from "../work-card/work-card";

export interface WorkTagCount {
  tag: string;
  count: number;
}

/** Most-used first, ties alphabetical so server and client agree; labels are unique keys. */
export function collectWorkTags(works: WorkCardProps[]): WorkTagCount[] {
  const counts = new Map<string, number>();

  for (const work of works) {
    for (const tag of new Set(work.tags ?? [])) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort(([tagA, countA], [tagB, countB]) => countB - countA || tagA.localeCompare(tagB))
    .map(([tag, count]) => ({ tag, count }));
}

export function filterWorksByTag(works: WorkCardProps[], tag: string | null): WorkCardProps[] {
  if (!tag) {
    return works;
  }
  return works.filter((work) => work.tags?.includes(tag));
}
