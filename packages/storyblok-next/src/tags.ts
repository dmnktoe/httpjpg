export const CMS_TAGS = {
  story: (slug: string) => `cms:story:${slug}`,
  stories: "cms:stories",
  config: "cms:config",
} as const;
