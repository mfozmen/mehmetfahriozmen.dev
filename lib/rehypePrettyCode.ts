import type { Options } from "rehype-pretty-code";
import type { ShikiTransformer } from "shiki";
import deepSpaceTheme from "@/lib/shikiTheme";

// Carries `expandable={false}` and `maxHeight={600}` from the fence meta to CodeBlockFigure.
const collapseMeta: ShikiTransformer = {
  pre(node) {
    const meta = this.options.meta?.__raw ?? "";
    if (/\bexpandable=\{false\}/.test(meta)) node.properties["data-expandable"] = "false";
    const maxHeight = /\bmaxHeight=\{(\d+)\}/.exec(meta)?.[1];
    if (maxHeight) node.properties["data-max-height"] = maxHeight;
  },
};

const rehypePrettyCodeOptions: Options = {
  theme: deepSpaceTheme,
  keepBackground: true,
  defaultLang: "text",
  transformers: [collapseMeta],
};

export default rehypePrettyCodeOptions;
