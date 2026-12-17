"use client";

import { setUmamiDisabled } from "@httpjpg/analytics";
import { useConsentCategory } from "@httpjpg/consent";
import { useHasMounted } from "@httpjpg/ui";
import { useEffect } from "react";

export function UmamiOptOut() {
  const hasMounted = useHasMounted();
  const isAllowed = useConsentCategory("analytics");

  useEffect(() => {
    if (hasMounted) {
      setUmamiDisabled(!isAllowed);
    }
  }, [hasMounted, isAllowed]);

  return null;
}
