"use client";

import { type ConsentCategory, useConsentCategory } from "@httpjpg/consent";
import { useHasMounted } from "@httpjpg/ui";
import type { ReactNode } from "react";

interface ConsentGateProps {
  category: ConsentCategory;
  children: ReactNode;
}

export function ConsentGate({ category, children }: ConsentGateProps) {
  // Hydration answers with the server's "no decision yet", which allows an opt-out
  // category; a child's effect (next/script loads there) would run before the stored
  // rejection is read. So nothing mounts until the client's own answer is known.
  const hasMounted = useHasMounted();
  const isAllowed = useConsentCategory(category);
  return hasMounted && isAllowed ? <>{children}</> : null;
}
