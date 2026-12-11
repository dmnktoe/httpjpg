"use client";

import { createContext, type Dispatch, type SetStateAction } from "react";

import type { PageActionsProps } from "./page-actions";

export const PageActionsContext = createContext<Dispatch<
  SetStateAction<PageActionsProps | null>
> | null>(null);
