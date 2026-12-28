import { describe, it, expect } from "vitest";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/schema";

describe("buildArticleSchema", () => {
  const post = {
    title: "Test Post",
    description: "A test description",
    coverImage: "/images/test.webp",
    date: "2026-04-05",
  };

  it("builds valid article schema", () => {
    const schema = buildArticleSchema(post, "writing", "test-post");
    expect(schema["@context"]).toBe("https://schema.org");
    expect(schema["@type"]).toBe("Article");
    expect(schema.headline).toBe("Test Post");
    expect(schema.description).toBe("A test description");
    expect(schema.url).toBe("https://mehmetfahriozmen.dev/writing/test-post");
  });

  it("constructs correct image URL", () => {
    const schema = buildArticleSchema(post, "lab", "test");
    expect(schema.image).toBe("https://mehmetfahriozmen.dev/images/test.webp");
  });

  it("uses correct section in URL", () => {
    const lab = buildArticleSchema(post, "lab", "my-slug");
    const writing = buildArticleSchema(post, "writing", "my-slug");
    expect(lab.url).toContain("/lab/");
    expect(writing.url).toContain("/writing/");
  });

  it("includes publish date, author and publisher", () => {
    const schema = buildArticleSchema(post, "writing", "test");
    const person = { "@type": "Person", name: "Mehmet Fahri Özmen", url: "https://mehmetfahriozmen.dev" };
    expect(schema.datePublished).toBe("2026-04-05");
    expect(schema.author).toEqual(person);
    expect(schema.publisher).toEqual(person);
  });
});

describe("buildBreadcrumbSchema", () => {
  it("builds valid breadcrumb schema", () => {
    const schema = buildBreadcrumbSchema("Lab", "lab", "My Post");
    expect(schema["@context"]).toBe("https://schema.org");
    expect(schema["@type"]).toBe("BreadcrumbList");
  });

  it("lists Home, the section and the post as positions 1 to 3", () => {
    const site = "https://mehmetfahriozmen.dev";
    expect(buildBreadcrumbSchema("Writing", "writing", "Post Title").itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: site },
      { "@type": "ListItem", position: 2, name: "Writing", item: `${site}/writing` },
      { "@type": "ListItem", position: 3, name: "Post Title" },
    ]);
  });
});
