import { toText } from "hast-util-to-text";
import type { Root } from "hast";
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";

const HEADING_RE = /^h[2-6]$/;

interface Waypoint {
  title: string;
  id: string;
  lat: number;
  lng: number;
}

const rehypeExtractWaypoint: Plugin<[], Root, Waypoint[]> = function (this: Plugin<[], Root, Waypoint[]>) {
  function compiler(tree: Root) {
    const waypoints: Waypoint[] = [];

    visit(tree, "element", (node) => {
      if (node.tagName === "section" && node.properties.dataLat !== undefined && node.properties.dataLng !== undefined) {
        const heading = node.children.find(
          (child) => child.type === "element" && HEADING_RE.test(child.tagName),
        );
        const title = heading ? toText(heading as any).trim() : "";
        const id = (heading as any)?.properties?.id as string ?? "";
        const lat = node.properties.dataLat as number;
        const lng = node.properties.dataLng as number;
        waypoints.push({ title, id, lat, lng });
      }
    });

    return waypoints;
  }

  Object.assign(this, { Compiler: compiler });
};

export default rehypeExtractWaypoint;
