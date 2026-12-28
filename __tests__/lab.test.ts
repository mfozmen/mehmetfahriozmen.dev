import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { getAllLabPosts, getLabPostBySlug } from "@/lib/lab";
import { getReadingTime } from "@/lib/posts";

describe("missing lab directory", () => {
  it("returns an empty list and no post when content/lab is absent", () => {
    const spy = vi.spyOn(fs, "existsSync").mockReturnValue(false);
    try {
      expect(getAllLabPosts()).toEqual([]);
      expect(getLabPostBySlug("building-skills-for-ai-coding-agents")).toBeUndefined();
    } finally {
      spy.mockRestore();
    }
  });
});

describe("getAllLabPosts", () => {
  it("returns posts sorted by date descending", () => {
    const posts = getAllLabPosts();
    for (let i = 1; i < posts.length; i++) {
      expect(posts[i - 1].date >= posts[i].date).toBe(true);
    }
  });

  it("each post has real metadata, a cover file on disk, and a reading time", () => {
    const posts = getAllLabPosts();
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(post.title, post.slug).toBeTruthy();
      expect(post.slug).toMatch(/^[a-z0-9-]+$/);
      expect(post.date, post.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(fs.existsSync(path.join("public", post.coverImage)), `${post.slug}: ${post.coverImage}`).toBe(true);
      expect(post.readingTime, post.slug).toBeGreaterThan(0);
      expect(post.tags.length, post.slug).toBeGreaterThan(0);
    }
  });

  it("each post description is between 100 and 160 characters", () => {
    const posts = getAllLabPosts();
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

describe("getLabPostBySlug", () => {
  it("returns a post for a valid slug", () => {
    const post = getLabPostBySlug("building-skills-for-ai-coding-agents");
    expect(post).toBeDefined();
    expect(post!.title).toBe("Lab Day: Building Skills for AI Coding Agents");
    expect(post!.content.trim().length).toBeGreaterThan(0);
    expect(post!.content).not.toContain("coverImage:"); // frontmatter is stripped
    expect(post!.readingTime).toBe(getReadingTime(post!.content));
  });

  it("returns undefined for an invalid slug", () => {
    const post = getLabPostBySlug("nonexistent-post");
    expect(post).toBeUndefined();
  });
});

describe("ogImage fallback", () => {
  const testSlug = "building-skills-for-ai-coding-agents";
  const perPostOgPath = path.join(process.cwd(), "public", "lab", testSlug, "og.webp");
  const sharedOgPath = path.join(process.cwd(), "public", "lab", "lab-day-og.webp");

  // Stub existsSync instead of writing to public/: parallel runs used to race on the real files.
  function withOgState<T>(state: { perPost: boolean; shared: boolean }, fn: () => T): T {
    const realExists = fs.existsSync;
    const spy = vi.spyOn(fs, "existsSync").mockImplementation((p) => {
      const resolved = path.resolve(String(p));
      if (resolved === perPostOgPath) return state.perPost;
      if (resolved === sharedOgPath) return state.shared;
      return realExists(p);
    });
    try {
      return fn();
    } finally {
      spy.mockRestore();
    }
  }

  it("getLabPostBySlug returns ogImage=undefined when neither per-post nor shared exists", () => {
    withOgState({ perPost: false, shared: false }, () => {
      const post = getLabPostBySlug(testSlug);
      expect(post).toBeDefined();
      expect(post!.ogImage).toBeUndefined();
    });
  });

  it("getLabPostBySlug returns per-slug og path when only per-post og.webp exists", () => {
    withOgState({ perPost: true, shared: false }, () => {
      const post = getLabPostBySlug(testSlug);
      expect(post).toBeDefined();
      expect(post!.ogImage).toBe(`/lab/${testSlug}/og.webp`);
    });
  });

  it("getAllLabPosts propagates ogImage=undefined when neither file exists", () => {
    withOgState({ perPost: false, shared: false }, () => {
      const posts = getAllLabPosts();
      const found = posts.find((p) => p.slug === testSlug);
      expect(found).toBeDefined();
      expect(found!.ogImage).toBeUndefined();
    });
  });

  it("getAllLabPosts propagates per-slug og path when only per-post og.webp exists", () => {
    withOgState({ perPost: true, shared: false }, () => {
      const posts = getAllLabPosts();
      const found = posts.find((p) => p.slug === testSlug);
      expect(found).toBeDefined();
      expect(found!.ogImage).toBe(`/lab/${testSlug}/og.webp`);
    });
  });

  it("getLabPostBySlug returns shared og path when only lab-day-og.webp exists", () => {
    withOgState({ perPost: false, shared: true }, () => {
      const post = getLabPostBySlug(testSlug);
      expect(post).toBeDefined();
      expect(post!.ogImage).toBe("/lab/lab-day-og.webp");
    });
  });

  it("getLabPostBySlug prefers per-slug og.webp over shared lab-day-og.webp", () => {
    withOgState({ perPost: true, shared: true }, () => {
      const post = getLabPostBySlug(testSlug);
      expect(post).toBeDefined();
      expect(post!.ogImage).toBe(`/lab/${testSlug}/og.webp`);
    });
  });

  it("getAllLabPosts propagates shared og path when only lab-day-og.webp exists", () => {
    withOgState({ perPost: false, shared: true }, () => {
      const posts = getAllLabPosts();
      const found = posts.find((p) => p.slug === testSlug);
      expect(found).toBeDefined();
      expect(found!.ogImage).toBe("/lab/lab-day-og.webp");
    });
  });
});
