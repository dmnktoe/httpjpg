"use client";

import { useMediaQuery } from "@httpjpg/ui";
import { type ComponentType, lazy, Suspense } from "react";

export function floatingOnly<P extends object>(
  query: string,
  load: () => Promise<ComponentType<P>>,
  displayName: string,
): ComponentType<P> {
  const Widget = lazy(async () => ({ default: await load() }));

  function FloatingOnly(props: P) {
    const matches = useMediaQuery(query) === true;
    if (!matches) {
      return null;
    }
    return (
      <Suspense fallback={null}>
        <Widget {...props} />
      </Suspense>
    );
  }
  FloatingOnly.displayName = displayName;
  return FloatingOnly;
}
