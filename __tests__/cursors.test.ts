import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "app/cursors.css"), "utf-8");
const folder = join(process.cwd(), "public/cursors");
const uses = [...css.matchAll(/url\("\/cursors\/([^"]+)"\) (\d+) (\d+), (?:default|text|pointer|zoom-in|zoom-out);/g)];
const cursors = [...new Map(uses.map((m) => [m[1], m])).values()];
const preloaded = [...css.matchAll(/content:([^;]+);/g)].map((m) => m[1]);

describe("themed cursors", () => {
  it("uses every cursor file, each with a system fallback", () => {
    expect(cursors.map((m) => m[1]).sort()).toEqual(readdirSync(folder).sort());
  });

  // Browsers drop a cursor without a size, one over 32px near the window edge, or one with its hotspot outside.
  it.each(cursors.map((m) => [m[1], Number(m[2]), Number(m[3])] as const))("%s is a 32px file with its hotspot inside", (file, x, y) => {
    expect(readFileSync(join(folder, file), "utf-8")).toContain('width="32" height="32"');
    expect(Math.max(x, y)).toBeLessThan(32);
  });

  it("preloads every frame that first shows on hover", () => {
    const onHover = cursors.map((m) => m[1]).filter((file) => file !== "rocket.svg");
    const onLinks = onHover.filter((file) => /^(text|fire)/.test(file));
    expect(onLinks.filter((file) => !preloaded[0].includes(`/cursors/${file}`))).toEqual([]);
    expect(onHover.filter((file) => !preloaded.at(-1)!.includes(`/cursors/${file}`))).toEqual([]);
  });
});
