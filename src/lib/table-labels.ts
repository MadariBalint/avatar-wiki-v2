import type { Element, ElementContent, Root } from "hast";
import { visit } from "unist-util-visit";

const elements = (node: Element, name: string): Element[] => {
  const found: Element[] = [];
  visit(node, "element", (child) => {
    if (child.tagName === name) found.push(child);
  });
  return found;
};

const textOf = (node: ElementContent): string =>
  node.type === "text"
    ? node.value
    : node.type === "element"
      ? node.children.map(textOf).join("")
      : "";

/**
 * Copies each column heading onto its cells as `data-label`, so narrow screens
 * can show a table row as a list without scrolling sideways.
 */
export default function rehypeTableLabels() {
  return (tree: Root) => {
    visit(tree, "element", (table) => {
      if (table.tagName !== "table") return;
      const labels = elements(table, "th").map((th) => textOf(th));
      for (const row of elements(table, "tr")) {
        elements(row, "td").forEach((cell, i) => {
          cell.properties.dataLabel = labels[i] ?? "";
        });
      }
    });
  };
}
