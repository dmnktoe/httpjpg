import { formatYear } from "../../lib/format";
import { Box } from "../box/box";
import { Link } from "../link/link";
import type { WorkCardProps } from "../work-card/work-card";

export interface WorkIndexProps {
  works: WorkCardProps[];
}

export function WorkIndex({ works }: WorkIndexProps) {
  return (
    <Box as="ul" css={{ m: 0, p: 0, borderTop: "1px solid currentColor", listStyle: "none" }}>
      {works.map((work, index) => (
        <Box as="li" key={work.slug || index} css={{ borderBottom: "1px solid currentColor" }}>
          <WorkIndexRow work={work} />
        </Box>
      ))}
    </Box>
  );
}

function WorkIndexRow({ work }: { work: WorkCardProps }) {
  const { title, date, dateEnd, slug, baseUrl = "/work", tags } = work;
  const years = formatYears(date, dateEnd);

  return (
    <Link
      href={`${baseUrl}/${slug}`}
      data-preview-image={previewImage(work)}
      data-preview-width={PREVIEW_WIDTH}
      css={{
        display: "grid",
        gridTemplateColumns: { base: "1fr", md: "6rem minmax(0, 1fr) minmax(0, 14rem)" },
        alignItems: "baseline",
        rowGap: "1",
        columnGap: "4",
        px: "2",
        py: "3",
        textDecoration: "none",
        _hover: { color: "pageBg", bg: "pageFg" },
        _focusVisible: { color: "pageBg", bg: "pageFg" },
      }}
    >
      <Box as="span" css={{ fontFamily: "mono", fontSize: "sm" }}>
        {years}
      </Box>
      <Box
        as="h3"
        css={{
          fontFamily: "headline",
          fontSize: { base: "2xl", md: "3xl" },
          lineHeight: 1,
          letterSpacing: "tighter",
          textWrap: "balance",
        }}
      >
        {title}
      </Box>
      {tags && tags.length > 0 && (
        <Box as="span" css={{ fontSize: "sm" }}>
          {[...new Set(tags)].join(", ")}
        </Box>
      )}
    </Link>
  );
}

function formatYears(date?: string | Date, dateEnd?: string | Date): string | null {
  const start = toYear(date);
  const end = toYear(dateEnd);
  return start && end && start !== end ? `${start}–${end}` : start;
}

function toYear(date?: string | Date): string | null {
  return formatYear(date instanceof Date ? date.toISOString() : date);
}

function previewImage({ images }: WorkCardProps): string | undefined {
  const [first] = images;
  return first?.url || first?.videoPoster || undefined;
}

const PREVIEW_WIDTH = 280;
