import type { SbWorkListData } from "@httpjpg/storyblok-utils";
import { WorkList } from "@httpjpg/ui";
import { memo } from "react";

import { filledFields } from "../../lib/blok-fields";
import { editableAttrs, spacingStyle } from "../../lib/use-blok";
import { parseCols, resolveStories, toWorkCardProps, type WorkStory } from "./lib";

export interface SbWorkListProps {
  blok: SbWorkListData;
}

export const SbWorkList = memo(function SbWorkList({ blok }: SbWorkListProps) {
  const fields = filledFields(blok);
  const work = fields.work as Array<string | WorkStory> | undefined;
  const stories = resolveStories(work);

  if (!stories.length) {
    return null;
  }

  const columns = parseCols(fields.columns) ?? 1;
  const columnsMd = parseCols(fields.columnsMd);
  const columnsLg = parseCols(fields.columnsLg);

  return (
    <WorkList
      {...editableAttrs(blok)}
      works={stories.map(toWorkCardProps)}
      gap={fields.gap}
      columns={columns}
      columnsMd={columnsMd}
      columnsLg={columnsLg}
      variant={fields.variant}
      showDividers={fields.showDividers}
      showTagFilter={fields.enableTagFilter}
      dividerProps={
        fields.showDividers
          ? {
              variant: fields.dividerVariant,
              pattern: fields.dividerPattern,
              color: fields.dividerColor,
              spacing: fields.dividerSpacing,
            }
          : undefined
      }
      {...spacingStyle(blok)}
    />
  );
});

SbWorkList.displayName = "SbWorkList";
