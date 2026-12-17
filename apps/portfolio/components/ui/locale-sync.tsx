"use client";

import { useEffect, useLayoutEffect } from "react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface LocaleSyncProps {
  lang: string;
}

// Every page states its own lang, as it does its theme: restoring the previous value on
// unmount would undo the next page's, whose effect runs first on a client navigation.
export function LocaleSync({ lang }: LocaleSyncProps) {
  useIsomorphicLayoutEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
