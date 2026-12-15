"use client";

import { type ConsentCategory, useConsentCategory } from "@httpjpg/consent";
import { useHasMounted } from "@httpjpg/ui";
import type { ReactNode } from "react";

interface ConsentGateProps {
  category: ConsentCategory;
  children: ReactNode;
}

export function ConsentGate({ category, children }: ConsentGateProps) {
  const hasMounted = useHasMounted();
  const isAllowed = useConsentCategory(category);
  return hasMounted && isAllowed ? <>{children}</> : null;
}
