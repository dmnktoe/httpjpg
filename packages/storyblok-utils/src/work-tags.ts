export const WORK_TAG_DATASOURCE_SLUG = "work-tags";

export const WORK_TAG_GROUPS = {
  discipline: "Discipline",
  platform: "Platform",
  kind: "Kind",
} as const;

export type WorkTagGroup = keyof typeof WORK_TAG_GROUPS;

export interface WorkTag {
  /** Stored in Storyblok and compared by the ranker. Never rename one. */
  value: string;
  /** What a visitor reads. Authored casing is the point — `iOS`, not `ios`. */
  label: string;
  group: WorkTagGroup;
}

function tags(group: WorkTagGroup, entries: Record<string, string>): WorkTag[] {
  return Object.entries(entries).map(([value, label]) => ({ value, label, group }));
}

/** Picked, never typed: three spellings would be three tags. New entries need `sync:datasources`. */
export const WORK_TAGS: readonly WorkTag[] = [
  ...tags("discipline", {
    development: "Development",
    "ui-design": "UI Design",
    branding: "Branding",
    typography: "Typography & Editorial",
    illustration: "Illustration",
    motion: "Motion & Sound",
    education: "Education",
  }),
  ...tags("platform", {
    web: "Web",
    ios: "iOS",
    print: "Print",
    installation: "Installation",
  }),
  ...tags("kind", {
    "client-work": "Client Work",
    collaboration: "Collaboration",
    "open-source": "Open Source",
    "student-work": "Student Work",
    community: "Community",
  }),
];

const BY_VALUE = new Map<string, WorkTag>(WORK_TAGS.map((tag) => [tag.value, tag]));

const CATALOG_INDEX = new Map<string, number>(WORK_TAGS.map((tag, index) => [tag.value, index]));

const GROUP_ORDER = new Map<WorkTagGroup, number>(
  (Object.keys(WORK_TAG_GROUPS) as WorkTagGroup[]).map((group, index) => [group, index]),
);

/** Unknown values are dropped, not shown as raw slugs: that is what makes retiring a tag safe. */
export function resolveWorkTags(values: readonly string[] | undefined): WorkTag[] {
  if (!values?.length) {
    return [];
  }

  const seen = new Set<string>();
  const resolved: WorkTag[] = [];
  for (const value of values) {
    const tag = BY_VALUE.get(value);
    if (tag && !seen.has(tag.value)) {
      seen.add(tag.value);
      resolved.push(tag);
    }
  }

  return resolved.sort(
    (a, b) =>
      (GROUP_ORDER.get(a.group) ?? 0) - (GROUP_ORDER.get(b.group) ?? 0) ||
      (CATALOG_INDEX.get(a.value) ?? 0) - (CATALOG_INDEX.get(b.value) ?? 0),
  );
}

export function workTagLabels(values: readonly string[] | undefined): string[] {
  return resolveWorkTags(values).map((tag) => tag.label);
}

export function workTagDatasourceEntries(): Array<{ name: string; value: string }> {
  return WORK_TAGS.map((tag) => ({
    name: `${WORK_TAG_GROUPS[tag.group]} · ${tag.label}`,
    value: tag.value,
  }));
}
