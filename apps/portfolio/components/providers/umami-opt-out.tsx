"use client";

import { setUmamiDisabled } from "@httpjpg/analytics";
import { useConsentCategory } from "@httpjpg/consent";
import { useHasMounted } from "@httpjpg/ui";
import { useEffect } from "react";

// `ConsentGate` keeps the script off a page loaded after a rejection, but a tracker that has
// already loaded stays on `window` and keeps counting. This stops it the moment the visitor
// rejects analytics, and lets it count again once they allow it.
export function UmamiOptOut() {
  const hasMounted = useHasMounted();
  const isAllowed = useConsentCategory("analytics");

  useEffect(() => {
    // Before hydration the server's "no decision yet" stands in for a stored rejection.
    if (hasMounted) {
      setUmamiDisabled(!isAllowed);
    }
  }, [hasMounted, isAllowed]);

  return null;
}
