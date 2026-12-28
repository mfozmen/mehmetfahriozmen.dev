import { describe, expect, it } from "vitest";
import { GET } from "@/app/feed.xml/route";
import { getAllPosts } from "@/lib/posts";
import { getAllLabPosts } from "@/lib/lab";

const SITE = "https://mehmetfahriozmen.dev";

describe("feed.xml", () => {
  it("lists writing and lab items together, newest first", async () => {
    const xml = await GET().text();
    const dates = [...xml.matchAll(/<pubDate>(.+?)<\/pubDate>/g)].map((m) => Date.parse(m[1]));

    expect(dates.length).toBeGreaterThan(1);
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  it("has exactly one item per published post and guide", async () => {
    const xml = await GET().text();
    const links = [...xml.matchAll(/<item>[\s\S]*?<link>(.+?)<\/link>/g)].map((m) => m[1]);
    const expected = [
      ...getAllPosts().map((p) => `${SITE}/writing/${p.slug}`),
      ...getAllLabPosts().map((p) => `${SITE}/lab/${p.slug}`),
    ];

    expect(links.sort()).toEqual(expected.sort());
  });
});
