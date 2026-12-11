// `next.config.ts` loads this file, so it must have no runtime imports.
export const CACHE_LIFE = {
  cms: {
    stale: 300,
    revalidate: 3600,
    expire: 86_400,
  },
} as const;
