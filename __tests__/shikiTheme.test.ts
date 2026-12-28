import { describe, it, expect } from "vitest";
import { codeToHtml } from "shiki";
import deepSpaceTheme, { PALETTE } from "@/lib/shikiTheme";
import rehypePrettyCodeOptions from "@/lib/rehypePrettyCode";

describe("deepSpaceTheme", () => {
  it("keyword amber stays dimmed, not the full brand #BA7517", () => {
    expect(PALETTE.keyword.toUpperCase()).not.toBe("#BA7517");
  });
});

describe("deepSpaceTheme applied by shiki", () => {
  // shiki ignores the token rules when `settings` is empty, and paints everything in one color.
  it("paints each kind of token with its palette color on the theme background", async () => {
    const html = await codeToHtml('const greeting = "hello"; // note', { lang: "js", theme: deepSpaceTheme });
    const colorOf = (text: string) =>
      [...html.matchAll(/<span style="color:(#[0-9A-F]{6})">([^<]*)<\/span>/gi)].find((m) => m[2].includes(text))?.[1].toUpperCase();

    expect(colorOf("const")).toBe(PALETTE.keyword.toUpperCase());
    expect(colorOf("hello")).toBe(PALETTE.string.toUpperCase());
    expect(colorOf("note")).toBe(PALETTE.comment.toUpperCase());
    expect(html).toContain(`background-color:${PALETTE.bg}`);
  });
});

describe("rehypePrettyCodeOptions", () => {
  it("wires the deep-space theme and a text default language", () => {
    expect(rehypePrettyCodeOptions.theme).toBe(deepSpaceTheme);
    expect(rehypePrettyCodeOptions.keepBackground).toBe(true);
    expect(rehypePrettyCodeOptions.defaultLang).toBe("text");
  });
});
