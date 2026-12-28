import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("CTA event data", () => {
  it("every tracked page value on a blog post names the post, not a static /writing", () => {
    const source = readFileSync(
      join(process.cwd(), "app/writing/[slug]/page.tsx"),
      "utf-8",
    );
    const pageValues = [...source.matchAll(/page:\s*(["'`][^"'`]+["'`])/g)].map((m) => m[1]);

    expect(pageValues.length).toBeGreaterThan(0);
    expect(new Set(pageValues)).toEqual(new Set(["`/writing/${slug}`"]));
  });
});
