import { render } from "@testing-library/react";

import {
  generateBreadcrumbSchema,
  generateCollectionPageSchema,
  generateCreativeWorkSchema,
  generatePersonSchema,
  generateProfilePageSchema,
  generateSiteGraph,
  JsonLd,
  schemaIds,
  serializeJsonLd,
  toGraph,
  WORK_SCHEMA_TYPES,
  workSchemaType,
} from "./schema-org";

type SchemaRecord = Record<string, unknown>;

function record(value: unknown): SchemaRecord {
  return value as SchemaRecord;
}

describe("schemaIds", () => {
  it("anchors the website and person ids on the site root", () => {
    expect(schemaIds("https://httpjpg.com/")).toEqual({
      website: "https://httpjpg.com/#website",
      person: "https://httpjpg.com/#person",
    });
  });
});

describe("generateSiteGraph", () => {
  it("links the WebSite to the Person by id", () => {
    const graph = generateSiteGraph({
      baseUrl: "https://httpjpg.com",
      name: "httpjpg",
      description: "Portfolio",
      inLanguage: "de-DE",
      author: {
        name: "Domenik",
        url: "https://httpjpg.com",
        image: "https://a.storyblok.com/f/1/me.jpg",
        sameAs: ["https://github.com/x"],
      },
    });
    const [website, person] = (graph?.["@graph"] ?? []) as readonly SchemaRecord[];
    expect(graph?.["@context"]).toBe("https://schema.org");
    expect(website).toMatchObject({
      "@type": "WebSite",
      "@id": "https://httpjpg.com/#website",
      url: "https://httpjpg.com/",
      name: "httpjpg",
      inLanguage: "de-DE",
      publisher: { "@id": "https://httpjpg.com/#person" },
    });
    expect(person).toMatchObject({
      "@type": "Person",
      "@id": "https://httpjpg.com/#person",
      name: "Domenik",
      image: "https://a.storyblok.com/f/1/me.jpg",
      sameAs: ["https://github.com/x"],
    });
  });

  it("drops the person reference when no author is configured", () => {
    const graph = generateSiteGraph({ baseUrl: "https://httpjpg.com", name: "httpjpg" });
    const nodes = (graph?.["@graph"] ?? []) as readonly SchemaRecord[];
    expect(nodes).toHaveLength(1);
    expect(nodes[0]).not.toHaveProperty("publisher");
  });

  it("returns null when there is nothing to describe", () => {
    expect(generateSiteGraph({ baseUrl: "https://httpjpg.com" })).toBeNull();
  });
});

describe("generatePersonSchema", () => {
  it("omits sameAs entirely when there are no profiles", () => {
    expect(generatePersonSchema({ name: "Domenik" })).not.toHaveProperty("sameAs");
  });
});

describe("generateCreativeWorkSchema", () => {
  it("returns a CreativeWork node keyed by its url", () => {
    const schema = record(
      generateCreativeWorkSchema({
        name: "My Project",
        url: "https://httpjpg.com/work/my-project",
        inLanguage: "de-DE",
      }),
    );
    expect(schema["@type"]).toBe("CreativeWork");
    expect(schema["@id"]).toBe("https://httpjpg.com/work/my-project#work");
    expect(schema.name).toBe("My Project");
    expect(schema.inLanguage).toBe("de-DE");
  });

  it("forwards author, site link, keywords and media", () => {
    const schema = record(
      generateCreativeWorkSchema({
        name: "Project",
        url: "https://httpjpg.com/work/p",
        description: "A description",
        image: ["https://cdn/a.jpg"],
        datePublished: "2025-01-02",
        dateModified: "2025-02-03",
        author: { "@id": "https://httpjpg.com/#person" },
        isPartOf: { "@id": "https://httpjpg.com/#website" },
        keywords: ["TypeScript", "Design"],
        video: [{ "@type": "VideoObject", name: "Clip" }],
        audio: [{ "@type": "MusicRecording", name: "Song" }],
        associatedMedia: [{ "@type": "ImageObject", contentUrl: "https://cdn/a.jpg" }],
      }),
    );
    expect(schema.author).toEqual({ "@id": "https://httpjpg.com/#person" });
    expect(schema.isPartOf).toEqual({ "@id": "https://httpjpg.com/#website" });
    expect(schema.keywords).toBe("TypeScript, Design");
    expect(schema.video).toHaveLength(1);
    expect(schema.audio).toHaveLength(1);
    expect(schema.associatedMedia).toHaveLength(1);
  });

  it("dates the work and spans its period", () => {
    const schema = record(
      generateCreativeWorkSchema({
        name: "n",
        url: "https://httpjpg.com/work/p",
        dateCreated: "2024-03-01",
        temporalCoverage: "2024-03-01/2025-01-31",
      }),
    );
    expect(schema).toMatchObject({
      dateCreated: "2024-03-01",
      temporalCoverage: "2024-03-01/2025-01-31",
    });
  });

  it("names a website's own address as its url", () => {
    const schema = record(
      generateCreativeWorkSchema({
        type: "WebSite",
        name: "Healform",
        url: "https://httpjpg.com/work/healform",
        link: "https://healform.de",
      }),
    );
    expect(schema).toMatchObject({
      "@type": "WebSite",
      "@id": "https://httpjpg.com/work/healform#work",
      url: "https://healform.de",
      mainEntityOfPage: "https://httpjpg.com/work/healform",
    });
    expect(schema).not.toHaveProperty("sameAs");
  });

  it("links any other work to its external page", () => {
    const schema = record(
      generateCreativeWorkSchema({
        type: "MusicRecording",
        name: "Track",
        url: "https://httpjpg.com/work/track",
        link: "https://soundcloud.com/te3shay/track",
      }),
    );
    expect(schema).toMatchObject({
      "@type": "MusicRecording",
      url: "https://httpjpg.com/work/track",
      sameAs: "https://soundcloud.com/te3shay/track",
    });
    expect(schema).not.toHaveProperty("mainEntityOfPage");
  });

  it("leaves optional fields out when omitted", () => {
    const schema = record(generateCreativeWorkSchema({ name: "n", url: "u" }));
    expect(schema).not.toHaveProperty("dateCreated");
    expect(schema).not.toHaveProperty("temporalCoverage");
    expect(schema).not.toHaveProperty("sameAs");
    expect(schema.author).toBeUndefined();
    expect(schema).not.toHaveProperty("keywords");
    expect(schema).not.toHaveProperty("video");
    expect(schema).not.toHaveProperty("audio");
    expect(schema).not.toHaveProperty("associatedMedia");
  });
});

describe("workSchemaType", () => {
  it("accepts the types the CMS offers and falls back to CreativeWork", () => {
    for (const type of WORK_SCHEMA_TYPES) {
      expect(workSchemaType(type)).toBe(type);
    }
    expect(workSchemaType("Person")).toBe("CreativeWork");
    expect(workSchemaType(undefined)).toBe("CreativeWork");
  });
});

describe("generateBreadcrumbSchema", () => {
  it("numbers the trail from one", () => {
    const schema = record(
      generateBreadcrumbSchema([
        { name: "Home", url: "https://httpjpg.com/" },
        { name: "Project", url: "https://httpjpg.com/work/p" },
      ]),
    );
    expect(schema.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://httpjpg.com/" },
      { "@type": "ListItem", position: 2, name: "Project", item: "https://httpjpg.com/work/p" },
    ]);
  });
});

describe("generateProfilePageSchema", () => {
  it("points mainEntity at the site person", () => {
    const schema = record(
      generateProfilePageSchema({
        url: "https://httpjpg.com/cv",
        name: "CV",
        personId: "https://httpjpg.com/#person",
      }),
    );
    expect(schema["@type"]).toBe("ProfilePage");
    expect(schema.mainEntity).toEqual({ "@id": "https://httpjpg.com/#person" });
  });
});

describe("generateCollectionPageSchema", () => {
  it("lists entries as a positioned ItemList", () => {
    const schema = record(
      generateCollectionPageSchema({
        url: "https://httpjpg.com/",
        name: "httpjpg",
        items: [{ name: "A", url: "https://httpjpg.com/work/a", image: "https://cdn/a.jpg" }],
      }),
    );
    expect(schema.mainEntity).toEqual({
      "@type": "ItemList",
      numberOfItems: 1,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          url: "https://httpjpg.com/work/a",
          name: "A",
          image: "https://cdn/a.jpg",
        },
      ],
    });
  });
});

describe("serializeJsonLd", () => {
  it("escapes `<` so CMS text cannot close the script tag", () => {
    const json = serializeJsonLd(toGraph([{ "@type": "Thing", name: "</script><b>x" }]));
    expect(json).not.toContain("<");
    expect(JSON.parse(json)["@graph"][0].name).toBe("</script><b>x");
  });
});

describe("JsonLd", () => {
  it("renders a ld+json script tag with the graph", () => {
    const data = toGraph([generateCreativeWorkSchema({ name: "A", url: "https://example.com" })]);
    const { container } = render(<JsonLd data={data} />);
    const script = container.querySelector("script");
    expect(script?.getAttribute("type")).toBe("application/ld+json");
    expect(JSON.parse(script?.innerHTML ?? "{}")).toEqual(JSON.parse(JSON.stringify(data)));
  });
});
