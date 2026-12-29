import { type SbWorkCardData, toSlideshowImage } from "@httpjpg/storyblok-utils";
import { WorkCard } from "@httpjpg/ui";
import { memo } from "react";

import { filledFields, toNumber } from "../../lib/blok-fields";
import { editableAttrs, spacingStyle } from "../../lib/use-blok";

export interface SbWorkCardProps {
  blok: SbWorkCardData;
}

export const SbWorkCard = memo(function SbWorkCard({ blok }: SbWorkCardProps) {
  const {
    description,
    date,
    date_end,
    slug,
    images,
    variant,
    priority,
    tags,
    overlay = "random",
    overlayInset,
  } = filledFields(blok);
  const { title, baseUrl = "/work" } = blok;
  const tagList = tags
    ?.split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  if (!images?.length) {
    return null;
  }

  return (
    <WorkCard
      {...editableAttrs(blok)}
      title={title}
      description={description}
      date={date}
      dateEnd={date_end}
      slug={slug}
      baseUrl={baseUrl}
      variant={variant}
      priority={priority}
      tags={tagList}
      images={images.map((img) => toSlideshowImage(img, title))}
      overlay={overlay}
      overlayInset={toNumber(overlayInset)}
      {...spacingStyle(blok)}
    />
  );
});

SbWorkCard.displayName = "SbWorkCard";
