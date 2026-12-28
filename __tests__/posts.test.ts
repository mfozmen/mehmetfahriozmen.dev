import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { getAllPosts, getPostBySlug, getReadingTime, formatDate, sortByDateDesc } from "@/lib/posts";

describe("getAllPosts", () => {
  it("returns posts sorted by date descending", () => {
    const posts = getAllPosts();
    for (let i = 1; i < posts.length; i++) {
      expect(posts[i - 1].date >= posts[i].date).toBe(true);
    }
  });

  it("each post has real metadata, a cover file on disk, and a reading time", () => {
    const posts = getAllPosts();
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(post.title, post.slug).toBeTruthy();
      expect(post.slug).toMatch(/^[a-z0-9-]+$/);
      expect(post.date, post.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(fs.existsSync(path.join("public", post.coverImage)), `${post.slug}: ${post.coverImage}`).toBe(true);
      expect(post.readingTime, post.slug).toBeGreaterThan(0);
    }
  });

  it("each post description is between 100 and 160 characters", () => {
    const posts = getAllPosts();
    for (const post of posts) {
      expect(
        post.description.length,
        `${post.slug} description is too short (${post.description.length} chars, minimum 100)`,
      ).toBeGreaterThanOrEqual(100);
      expect(
        post.description.length,
        `${post.slug} description is too long (${post.description.length} chars, maximum 160)`,
      ).toBeLessThanOrEqual(160);
    }
  });
});

describe("getPostBySlug", () => {
  it("returns a post for a valid slug", () => {
    const post = getPostBySlug("hardest-refactor");
    expect(post).toBeDefined();
    expect(post!.title).toBe("The Hardest Refactor: From Engineer to Manager");
    expect(post!.content.trim().length).toBeGreaterThan(0);
    expect(post!.content).not.toContain("coverImage:"); // frontmatter is stripped
    expect(post!.readingTime).toBe(getReadingTime(post!.content));
  });

  it("returns undefined for an invalid slug", () => {
    const post = getPostBySlug("nonexistent-post");
    expect(post).toBeUndefined();
  });
});

describe("getReadingTime", () => {
  it("calculates reading time based on word count", () => {
    const words200 = Array(200).fill("word").join(" ");
    expect(getReadingTime(words200)).toBe(1);
  });

  it("rounds up partial minutes", () => {
    const words201 = Array(201).fill("word").join(" ");
    expect(getReadingTime(words201)).toBe(2);
  });

  it("counts words, not the blank lines and indentation around them", () => {
    expect(getReadingTime(`\n\n${Array(200).fill("word").join("\n\n  ")}\n`)).toBe(1);
  });

  it("handles short content", () => {
    expect(getReadingTime("hello world")).toBe(1);
  });
});

describe("sortByDateDesc", () => {
  it("returns -1 when first date is newer", () => {
    expect(sortByDateDesc({ date: "2026-03-25" }, { date: "2026-01-01" })).toBe(-1);
  });

  it("returns 1 when first date is older", () => {
    expect(sortByDateDesc({ date: "2025-01-01" }, { date: "2026-03-25" })).toBe(1);
  });

  it("returns 0 when dates are equal", () => {
    expect(sortByDateDesc({ date: "2026-03-25" }, { date: "2026-03-25" })).toBe(0);
  });
});

describe("formatDate", () => {
  it("formats ISO date to human-readable", () => {
    expect(formatDate("2026-03-25")).toBe("March 25, 2026");
  });

  it("formats different months correctly", () => {
    expect(formatDate("2025-01-01")).toBe("January 1, 2025");
    expect(formatDate("2024-12-31")).toBe("December 31, 2024");
  });
});

describe("ogImage fallback", () => {
  const testSlug = "hardest-refactor";
  const ogPath = path.join(process.cwd(), "public", "writing", testSlug, "og.webp");

  // Stub existsSync instead of writing to public/: parallel runs used to race on the real file.
  function withOgExists<T>(exists: boolean, fn: () => T): T {
    const realExists = fs.existsSync;
    const spy = vi.spyOn(fs, "existsSync").mockImplementation((p) => (path.resolve(String(p)) === ogPath ? exists : realExists(p)));
    try {
      return fn();
    } finally {
      spy.mockRestore();
    }
  }

  const withoutOgFile = <T>(fn: () => T): T => withOgExists(false, fn);
  const withOgFile = <T>(fn: () => T): T => withOgExists(true, fn);

  it("getPostBySlug returns ogImage=undefined when no og.webp exists", () => {
    withoutOgFile(() => {
      const post = getPostBySlug(testSlug);
      expect(post).toBeDefined();
      expect(post!.ogImage).toBeUndefined();
    });
  });

  it("getPostBySlug returns the og path when og.webp exists", () => {
    withOgFile(() => {
      const post = getPostBySlug(testSlug);
      expect(post).toBeDefined();
      expect(post!.ogImage).toBe(`/writing/${testSlug}/og.webp`);
    });
  });

  it("getAllPosts propagates ogImage=undefined when no og.webp exists", () => {
    withoutOgFile(() => {
      const posts = getAllPosts();
      const found = posts.find((p) => p.slug === testSlug);
      expect(found).toBeDefined();
      expect(found!.ogImage).toBeUndefined();
    });
  });

  it("getAllPosts propagates the og path when og.webp exists", () => {
    withOgFile(() => {
      const posts = getAllPosts();
      const found = posts.find((p) => p.slug === testSlug);
      expect(found).toBeDefined();
      expect(found!.ogImage).toBe(`/writing/${testSlug}/og.webp`);
    });
  });
});
