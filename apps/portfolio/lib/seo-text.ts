export const DESCRIPTION_LIMIT = 160;

const ELLIPSIS = "…";
const MATH_LETTER = /(?=\p{Math})[\p{L}\p{Nd}]/gu;
const STAR_EMPHASIS = /(\*{1,3})(?=\S)(.+?)(?<=\S)\1/g;
const UNDERSCORE_EMPHASIS = /(?<![\p{L}\p{N}_])(_{1,3})(?=\S)(.+?)(?<=\S)\1(?![\p{L}\p{N}_])/gu;
const TRAILING_PUNCTUATION = /[\s,;:.\-–—]+$/u;
const SENTENCE = /^.+?[.!?](?=\s|$)/u;

export function plainTitle(value: string): string {
  return collapseSpace(
    value
      .replace(MATH_LETTER, (char) => char.normalize("NFKC"))
      .replace(STAR_EMPHASIS, "$2")
      .replace(UNDERSCORE_EMPHASIS, "$2"),
  );
}

export function clipText(value: string, limit = DESCRIPTION_LIMIT): string {
  const text = collapseSpace(value);
  const chars = Array.from(text);
  if (chars.length <= limit) {
    return text;
  }
  const words = chars
    .slice(0, limit)
    .join("")
    .replace(/\s*\S*$/u, "");
  const head = words || chars.slice(0, limit - 1).join("");
  return `${head.replace(TRAILING_PUNCTUATION, "")}${ELLIPSIS}`;
}

export function captionLead(caption: string | undefined): string | undefined {
  const line = caption
    ?.split("\n")
    .map((part) => part.trim())
    .find(Boolean);
  if (!line) {
    return undefined;
  }
  return clipText(line.match(SENTENCE)?.[0] ?? line);
}

function collapseSpace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}
