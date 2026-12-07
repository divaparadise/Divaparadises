import type { BlockNode, DocNode, InlineNode } from "../types";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Slugger ที่ dedupe แบบ deterministic (ใช้ร่วม renderer + TOC ให้ id ตรงกัน) */
export function createSlugger(): (text: string) => string {
  const counts = new Map<string, number>();
  return (text: string): string => {
    const base = slugify(text) || "section";
    const next = (counts.get(base) ?? 0) + 1;
    counts.set(base, next);
    return next === 1 ? base : `${base}-${next}`;
  };
}

export type TocItem = { id: string; text: string; level: 1 | 2 | 3 };

export function inlineText(nodes?: InlineNode[]): string {
  if (!nodes) return "";
  return nodes
    .map((node) => (node.type === "text" ? node.text : " "))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildToc(doc: DocNode): TocItem[] {
  const items: TocItem[] = [];
  const slugger = createSlugger();

  const walkBlocks = (blocks: BlockNode[]): void => {
    for (const block of blocks) {
      if (block.type === "heading") {
        const text = inlineText(block.content);
        items.push({ id: slugger(text), text, level: block.attrs.level });
      } else if (block.type === "blockquote") {
        walkBlocks(block.content);
      } else if (block.type === "bulletList" || block.type === "orderedList") {
        for (const item of block.content) walkBlocks(item.content);
      }
    }
  };

  walkBlocks(doc.content);
  return items;
}
