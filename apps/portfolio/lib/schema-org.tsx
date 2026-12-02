import type {
  BreadcrumbList,
  CollectionPage,
  CreativeWork,
  Graph,
  Person,
  ProfilePage,
  SocialMediaPosting,
  Thing,
  WebPage,
  WebSite,
} from "schema-dts";

interface SchemaAuthor {
  name: string;
  url?: string;
  sameAs?: string[];
  image?: string;
  /** Number of posts written, for a profile's `agentInteractionStatistic`. */
  postCount?: number;
}

interface SchemaRef {
  "@id": string;
}

interface SchemaIds {
  website: string;
  person: string;
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface ListedItem {
  name: string;
  url: string;
  image?: string;
}

export const WORK_SCHEMA_TYPES = [
  "CreativeWork",
  "VisualArtwork",
  "WebSite",
  "SoftwareApplication",
  "MusicRecording",
] as const;

export type WorkSchemaType = (typeof WORK_SCHEMA_TYPES)[number];

const LINKED_WORK_TYPES: ReadonlySet<WorkSchemaType> = new Set(["WebSite", "SoftwareApplication"]);

export function schemaIds(baseUrl: string): SchemaIds {
  const base = trimTrailingSlash(baseUrl);
  return { website: `${base}/#website`, person: `${base}/#person` };
}

export function generateSiteGraph({
  baseUrl,
  name,
  description,
  inLanguage,
  author,
}: {
  baseUrl: string;
  name?: string;
  description?: string;
  inLanguage?: string;
  author?: SchemaAuthor | null;
}): Graph | null {
  const ids = schemaIds(baseUrl);
  const nodes: Thing[] = [];

  if (name) {
    const website: WebSite = {
      "@type": "WebSite",
      "@id": ids.website,
      url: `${trimTrailingSlash(baseUrl)}/`,
      name,
      description,
      inLanguage,
      ...(author ? { author: { "@id": ids.person }, publisher: { "@id": ids.person } } : {}),
    };
    nodes.push(website);
  }
  if (author) {
    nodes.push(generatePersonSchema({ ...author, id: ids.person }));
  }

  return nodes.length ? toGraph(nodes) : null;
}

export function generatePersonSchema({
  id,
  name,
  url,
  sameAs,
  image,
  postCount,
}: SchemaAuthor & { id?: string }): Person {
  return {
    "@type": "Person",
    ...(id ? { "@id": id } : {}),
    name,
    url,
    ...(image ? { image } : {}),
    ...(sameAs?.length ? { sameAs } : {}),
    ...(postCount !== undefined
      ? {
          agentInteractionStatistic: {
            "@type": "InteractionCounter",
            interactionType: { "@type": "WriteAction" },
            userInteractionCount: postCount,
          },
        }
      : {}),
  };
}

export function workSchemaType(value: unknown): WorkSchemaType {
  return WORK_SCHEMA_TYPES.find((type) => type === value) ?? "CreativeWork";
}

export function generateCreativeWorkSchema({
  type = "CreativeWork",
  name,
  description,
  image,
  url,
  link,
  datePublished,
  dateModified,
  dateCreated,
  temporalCoverage,
  author,
  inLanguage,
  isPartOf,
  keywords,
  video,
  audio,
  associatedMedia,
}: {
  type?: WorkSchemaType;
  name: string;
  description?: string;
  image?: string | string[];
  url: string;
  link?: string;
  datePublished?: string;
  dateModified?: string;
  dateCreated?: string;
  temporalCoverage?: string;
  author?: SchemaRef;
  inLanguage?: string;
  isPartOf?: SchemaRef;
  keywords?: string[];
  video?: Thing[];
  audio?: Thing[];
  associatedMedia?: Thing[];
}): CreativeWork {
  const isOwnLink = Boolean(link) && LINKED_WORK_TYPES.has(type);
  return {
    "@type": type,
    "@id": `${url}#work`,
    name,
    description,
    image,
    url: isOwnLink ? link : url,
    ...(isOwnLink ? { mainEntityOfPage: url } : link ? { sameAs: link } : {}),
    datePublished,
    dateModified,
    ...(dateCreated ? { dateCreated } : {}),
    ...(temporalCoverage ? { temporalCoverage } : {}),
    author,
    inLanguage,
    isPartOf,
    ...(keywords?.length ? { keywords: keywords.join(", ") } : {}),
    // schema-dts can't type mixed media lists.
    ...(video?.length ? { video: video as CreativeWork["video"] } : {}),
    ...(audio?.length ? { audio: audio as CreativeWork["audio"] } : {}),
    ...(associatedMedia?.length
      ? { associatedMedia: associatedMedia as CreativeWork["associatedMedia"] }
      : {}),
  } as CreativeWork;
}

export function generateSocialMediaPostingSchema({
  url,
  headline,
  text,
  image,
  video,
  audio,
  datePublished,
  dateModified,
  author,
  inLanguage,
  isPartOf,
}: {
  url: string;
  headline?: string;
  text?: string;
  image?: Thing[];
  video?: Thing[];
  audio?: Thing[];
  datePublished?: string;
  dateModified?: string;
  author?: SchemaRef;
  inLanguage?: string;
  isPartOf?: SchemaRef;
}): SocialMediaPosting {
  return {
    "@type": "SocialMediaPosting",
    "@id": `${url}#post`,
    url,
    mainEntityOfPage: url,
    ...(headline ? { headline } : {}),
    ...(text ? { text } : {}),
    datePublished,
    dateModified,
    author,
    inLanguage,
    isPartOf,
    // schema-dts can't type mixed media lists.
    ...(image?.length ? { image: image as SocialMediaPosting["image"] } : {}),
    ...(video?.length ? { video: video as SocialMediaPosting["video"] } : {}),
    ...(audio?.length ? { audio: audio as SocialMediaPosting["audio"] } : {}),
  } as SocialMediaPosting;
}

export function generateWebPageSchema({
  url,
  name,
  description,
  inLanguage,
  isPartOf,
}: {
  url: string;
  name: string;
  description?: string;
  inLanguage?: string;
  isPartOf?: SchemaRef;
}): WebPage {
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    ...(description ? { description } : {}),
    inLanguage,
    isPartOf,
  };
}

export function generateBreadcrumbSchema(items: BreadcrumbItem[]): BreadcrumbList {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateProfilePageSchema({
  url,
  name,
  personId,
  person,
  hasPart,
  dateCreated,
  dateModified,
  inLanguage,
  isPartOf,
}: {
  url: string;
  name: string;
  personId: string;
  /** Inlines the person (e.g. with a post count) instead of only referencing it. */
  person?: SchemaAuthor;
  hasPart?: Thing[];
  dateCreated?: string;
  dateModified?: string;
  inLanguage?: string;
  isPartOf?: SchemaRef;
}): ProfilePage {
  return {
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    name,
    mainEntity: person ? generatePersonSchema({ ...person, id: personId }) : { "@id": personId },
    dateCreated,
    dateModified,
    inLanguage,
    isPartOf,
    // schema-dts can't type mixed part lists.
    ...(hasPart?.length ? { hasPart: hasPart as ProfilePage["hasPart"] } : {}),
  } as ProfilePage;
}

export function generateCollectionPageSchema({
  url,
  name,
  description,
  items,
  isPartOf,
}: {
  url: string;
  name: string;
  description?: string;
  items: ListedItem[];
  isPartOf?: SchemaRef;
}): CollectionPage {
  return {
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name,
    description,
    isPartOf,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: item.url,
        name: item.name,
        ...(item.image ? { image: item.image } : {}),
      })),
    },
  };
}

export function toGraph(nodes: Thing[]): Graph {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function JsonLd({ data }: { data: Graph }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

/** Escapes `<` so CMS text can't close the script tag. */
export function serializeJsonLd(data: Graph): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}
