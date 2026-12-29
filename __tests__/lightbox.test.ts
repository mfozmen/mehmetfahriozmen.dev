import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import PhotoCaption from "@/components/about/PhotoCaption";
import ZoomableImage from "@/components/ZoomableImage";
import { withViewTransition } from "@/lib/viewTransition";

function stubBrowser({ supported, reducedMotion }: { supported: boolean; reducedMotion: boolean }) {
  const startViewTransition = vi.fn((update: () => void) => {
    update();
    return { ready: Promise.reject(new Error("skipped")), finished: Promise.resolve() };
  });
  vi.stubGlobal("document", supported ? { startViewTransition } : {});
  vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
  return startViewTransition;
}

afterEach(() => vi.unstubAllGlobals());

describe("withViewTransition", () => {
  it.each([
    { supported: true, reducedMotion: false, animated: 1 },
    { supported: true, reducedMotion: true, animated: 0 },
    { supported: false, reducedMotion: false, animated: 0 },
  ])("updates once (supported: $supported, reduced motion: $reducedMotion)", async ({ animated, ...browser }) => {
    const start = stubBrowser(browser);
    const update = vi.fn();
    await withViewTransition(update);
    expect(update).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledTimes(animated);
  });
});

describe("ZoomableImage", () => {
  const html = renderToStaticMarkup(
    // eslint-disable-next-line react/no-children-prop -- a required prop, so the types want it here
    createElement(ZoomableImage, {
      src: "/a.webp",
      alt: "A diagram",
      caption: "Caption",
      children: createElement("img", { src: "/thumb.webp", alt: "A diagram" }),
    }),
  );

  it("opens from a real button that keeps the image's alt as its name", () => {
    expect(html).toMatch(/<button type="button" aria-haspopup="dialog"[^>]*><img src="\/thumb.webp" alt="A diagram"/);
  });

  it("does not load the full-size file before it is asked for", () => {
    expect(html).not.toContain("/a.webp");
  });

  it("gives the dialog a name and a close button", () => {
    expect(html).toMatch(/<dialog[^>]*aria-label="A diagram"/);
    expect(html).toContain("Close");
  });
});

it("About photos are zoomable", () => {
  const html = renderToStaticMarkup(createElement(PhotoCaption, { src: "/about/cat.webp", alt: "Cat", width: 280, height: 373 }));
  expect(html).toContain("<dialog");
});

// WebKit crashes when overflow changes during a view transition.
it("releases the scroll lock while the image opens or closes", () => {
  const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf-8");
  const locks = [...css.matchAll(/^(html[^{]*lightbox[^{]*)\{[^}]*overflow: hidden/gm)].map((m) => m[1].trim());
  expect(locks).toEqual(["html:has(.lightbox[open]:not([data-opening], [data-closing]))"]);
});
