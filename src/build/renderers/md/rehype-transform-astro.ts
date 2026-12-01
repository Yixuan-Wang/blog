import type { Element, Root, Text } from "hast";
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import { kebabCaseToCamelCase } from "~/utils/stub";
import { unoConfig } from '~/../uno.config'


const rehypeTransformAstro: Plugin<[], Root> = () => {
  return (tree) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "style" || node.tagName === "script") {
        node.properties = node.properties ?? {};
        // Astro's runtime JSX renderer will escape, raw content needs
        // to be concatenated via `set:html`.
        const raw = node.children
          .map((child) => (child.type === "text" ? (child as Text).value : ""))
          .join("");
        if (raw) {
          node.properties["set:html"] = raw;
          node.children = [];
        }
      } else if (node.tagName === "component") {
        const component = kebabCaseToCamelCase(
          (node.properties?.is as string) ?? "fragment",
        );
        node.tagName = component;

        // If a <component> has `escape` its children will be guaranteed to be escaped.
        const escape = Object.hasOwn(node.properties ?? {}, "escape");
        if (escape) {
          delete node.properties.escape;
        }

        // If all children of a <component> are text nodes,
        // we treat them as raw content.
        if (
          !escape &&
          node.children.length > 0 &&
          node.children.every((child) => child.type === "text")
        ) {
          node.properties = node.properties ?? {};
          node.properties["set:html"] = node.children
            .map((child) => (child as Text).value)
            .join("");
          node.children = [];
        }

        if (node.properties?.is) {
          delete node.properties.is;
        }
      }
    });

    const foldoutInsert = tree.children.findIndex(node => node.type === "comment" && node.value.trim() === "more");
    if (foldoutInsert >= 0) {
      tree.children.splice(foldoutInsert, 0, {
        type: "element",
        tagName: "slot",
        children: [],
        properties: {
          name: "foldout",
        },
      });
    }

    // visit(tree, "text", (node, _, parent) => {
    //   if (parent?.type === "element" && parent?.tagName === "style")
    //     return;
    //   (node as Text).value = (node as unknown as Text).value
    //     .replaceAll("{", "\u001B#x7B;")
    //     .replaceAll("}", "\u001B#x7D;");
    // });
    
    return tree;
  };
};

export default rehypeTransformAstro;
