import { describe, it, expect, vi, beforeEach } from "vitest";
import { getAllPosts } from "@/lib/posts";
import { getAllLabPosts } from "@/lib/lab";
import { getLatestSignals } from "@/components/LatestSignals";

vi.mock("@/lib/posts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/posts")>()),
  getAllPosts: vi.fn(),
}));
vi.mock("@/lib/lab", () => ({ getAllLabPosts: vi.fn() }));

const post = (slug: string, date: string, title = slug) => ({
  title, date, slug, description: `about ${slug}`, readingTime: 4, coverImage: `/covers/${slug}.webp`,
});

describe("getLatestSignals", () => {
  beforeEach(() => {
    vi.mocked(getAllPosts).mockReturnValue([post("essay-new", "2026-05-03"), post("essay-old", "2026-01-01")]);
    vi.mocked(getAllLabPosts).mockReturnValue([
      { ...post("guide-new", "2026-05-02", "Lab Day: Guide"), tags: [] },
      { ...post("guide-old", "2026-05-01", "Lab Day: Older Guide"), tags: [] },
    ]);
  });

  it("mixes both sections and keeps the 3 newest, newest first", () => {
    expect(getLatestSignals().map((i) => i.slug)).toEqual(["essay-new", "guide-new", "guide-old"]);
  });

  it("marks each item with its kind and links to its own section", () => {
    const [essay, guide] = getLatestSignals();
    expect(essay).toEqual({ ...post("essay-new", "2026-05-03"), kind: "field-notes", href: "/writing/essay-new" });
    expect(guide).toMatchObject({ kind: "lab-day", href: "/lab/guide-new", coverImage: "/covers/guide-new.webp" });
  });

  it("strips the Lab Day prefix from guide titles", () => {
    expect(getLatestSignals()[1].title).toBe("Guide");
  });
});
