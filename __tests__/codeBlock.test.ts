import { createElement, lazy } from "react";
import { renderToReadableStream, renderToStaticMarkup } from "react-dom/server";
import rehypePrettyCode from "rehype-pretty-code";
import { describe, expect, it } from "vitest";
import { CodePre, InlineCode } from "@/components/writing/CodeBlock";
import options from "@/lib/rehypePrettyCode";

const textProps = { "data-language": "text", "data-theme": "deep-space" };
const line = (text: string) => createElement("span", { "data-line": "", key: text }, text);

async function render(element: React.ReactElement) {
  const stream = await renderToReadableStream(element);
  await stream.allReady;
  return new Response(stream).text();
}

describe("InlineCode", () => {
  it("styles inline code as inline", () => {
    expect(renderToStaticMarkup(createElement(InlineCode, textProps, line("npm test")))).toContain("inline-code");
  });

  it.each([1, 3])("renders a %d-line text fence as a block", (count) => {
    const lines = Array.from({ length: count }, (_, i) => line(`line ${i}`));
    const code = createElement(InlineCode, textProps, lines);
    const html = renderToStaticMarkup(createElement(CodePre, textProps, code));
    expect(html).toContain("line 0");
    expect(html).not.toContain("inline-code");
  });

  // On long pages React streams the lines as lazy chunks, so they can't be counted from props.
  it("renders a text fence as a block when its lines arrive lazily", async () => {
    const Lines = lazy(async () => ({ default: () => [line("one"), line("two")] }));
    const code = createElement(InlineCode, textProps, createElement(Lines));
    const html = await render(createElement(CodePre, textProps, code));
    expect(html).toContain("two");
    expect(html).not.toContain("inline-code");
  });
});

describe("fence meta", () => {
  type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; data?: object; children?: Node[] };

  async function preProperties(meta: string) {
    const code: Node = { type: "element", tagName: "code", properties: { className: ["language-ts"] }, data: { meta }, children: [{ type: "text", value: "const a = 1;\n" }] };
    const tree: Node = { type: "root", children: [{ type: "element", tagName: "pre", properties: {}, children: [code] }] };
    const transform = rehypePrettyCode(options) as unknown as (tree: Node) => Promise<void>;
    await transform(tree);
    const find = (node: Node): Node | undefined => (node.tagName === "pre" ? node : node.children?.map(find).find(Boolean));
    return find(tree)!.properties!;
  }

  it("passes expandable={false} to the block", async () => {
    expect(await preProperties("expandable={false}")).toHaveProperty("dataExpandable", "false");
  });

  it("passes maxHeight to the block", async () => {
    expect(await preProperties('title="a.ts" maxHeight={600}')).toHaveProperty("dataMaxHeight", "600");
  });

  it("leaves a plain fence on the defaults", async () => {
    const properties = await preProperties('title="a.ts"');
    expect(properties).not.toHaveProperty("dataExpandable");
    expect(properties).not.toHaveProperty("dataMaxHeight");
  });
});
