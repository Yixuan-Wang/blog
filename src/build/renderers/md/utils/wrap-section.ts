import type { Element, Root, RootContent, Node, ElementContent } from "hast";
import { h, type Properties } from "hastscript";
import { parse as parseYaml } from "@std/yaml";
import { toText } from "hast-util-to-text";

const isPlainObject = (val: any): val is Record<string, unknown> => {
  if (typeof val !== 'object' || val === null) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
};


/**
 * Wraps all children in a `<section>` element.
 *
 * @param children
 * @returns A `<section>` element containing the children.
*/
export function wrapSectionHandlerDefault(
  children: ElementContent[],
): Element {
  // @ts-ignore
  return h("section", {}, ...children);
}

/**
 * Wraps all children in a `<section>` element and extracts YAML metadata from the first `<pre><code class="language-yaml">` block.
 *
 * @param children
 * @returns A `<section>` element containing the children, with properties extracted from the YAML metadata.
 */
export function wrapSectionHandlerExtractYaml(children: ElementContent[]): Element {
  const properties: Properties = {};
  let metadataChildrenIndex: number | null = null;
  for (const [idx, child] of children.entries()) {
    if (
      child.type === "element"
      && child.tagName === "pre"
      && child.children?.[0]?.type === "element"
      && child.children[0].tagName === "code"
      && child.children[0].properties?.className?.includes("language-yaml")
    ) {
      metadataChildrenIndex = idx;
      // @ts-ignore
      const metadataText = toText(child);
      try {
        const metadata = parseYaml(metadataText);
        if (isPlainObject(metadata)) {
          Object.assign(properties, Object.fromEntries(Object.entries(metadata).map(([key, val]) => [`data-${key}`, val])));
        } else {
          console.warn("Parsed YAML metadata is not a plain object", metadataText, metadata);
        }
      } catch (err) {
        console.warn("Failed to parse YAML metadata", metadataText, err);
      }
    }
  }

  if (metadataChildrenIndex !== null) {
    children.splice(metadataChildrenIndex, 1);
  }

  // @ts-ignore
  return h("section", properties, ...children);
}

const HEADING_RE = /^h([2-6])$/;

function getHeadingLevel(node: ElementContent): number | null {
  if (node.type !== "element") return null;
  const match = HEADING_RE.exec(node.tagName);
  return match ? Number(match[1]) : null;
}

/**
 * A helper function that groups content by nested sections based on `<h2>`–`<h6>` headings.
 *
 * Content will be treated as top-level content and not wrapped in a section:
 * - before the first heading (`<h2>`–`<h6>`)
 * - between `<hr>` and the next heading (`<h2>`–`<h6>`)
 *
 * @param tree The root node to process.
 * @param wrapSectionHandler The function to use for wrapping sections.
 * @returns The root node with wrapped sections.
 */
export function wrapSection(
  tree: Root,
  wrapSectionHandler: (children: ElementContent[]) => Element = wrapSectionHandlerDefault,
) {
  const allSections: ElementContent[] = [];
  const stack: { level: number; children: ElementContent[] }[] = [];

  function concludeTopSection() {
    const frame = stack.pop();
    if (!frame || frame.children.length === 0) return;

    const currentSection = wrapSectionHandler(frame.children);
    if (stack.length > 0) {
      stack[stack.length - 1].children.push(currentSection);
    } else {
      allSections.push(currentSection);
    }
  }

  function concludeAllSections() {
    while (stack.length > 0) {
      concludeTopSection();
    }
  }

  for (const child of tree.children as ElementContent[]) {
    const headingLevel = getHeadingLevel(child);
    if (headingLevel !== null) {
      while (stack.length > 0 && stack[stack.length - 1].level >= headingLevel) {
        concludeTopSection();
      }
      stack.push({ level: headingLevel, children: [child] });
    } else if (child.type === "element" && child.tagName === "hr") {
      // Conclude all open sections and force following content to be trailing top-level content or a new section
      concludeAllSections();
      allSections.push(child);
    } else if (stack.length === 0) {
      // Use top-level content if there's no current section being built
      allSections.push(child);
    } else {
      stack[stack.length - 1].children.push(child);
    }
  }

  concludeAllSections();

  tree.children = allSections;
  return tree;
}
