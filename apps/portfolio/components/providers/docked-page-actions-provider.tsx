"use client";

import {
  PageActionsProvider,
  type PageActionsProviderProps,
  type PagePreview,
  useMediaQuery,
} from "@httpjpg/ui";
import { lazy, useState } from "react";

import { useDockLink } from "./dock-provider";

const WeblocMiniature = lazy(() =>
  import("./dock-tiles").then((tiles) => ({ default: tiles.WeblocMiniature })),
);

const FLOATING_QUERY = "(min-width: 64rem)";

export function DockedPageActionsProvider(
  props: Omit<PageActionsProviderProps, "previewInDock" | "onPreviewChange">,
) {
  const [preview, setPreview] = useState<PagePreview | null>(null);
  const floating = useMediaQuery(FLOATING_QUERY) === true;

  useDockLink(
    preview
      ? {
          id: "preview",
          label: "(っ◔◡◔)っ ♥ preview •°*“˜.•°*“˜ ↗",
          openLabel: "Open the live site",
          href: preview.href,
          tile: <WeblocMiniature />,
          enabled: floating,
        }
      : null,
  );

  return <PageActionsProvider {...props} previewInDock onPreviewChange={setPreview} />;
}
