import type { BlockNode, DocNode, HeadingLevel, InlineNode, Mark } from "../types";
import { isAllowedHref, isAllowedImageSrc } from "../url";
import { normalizeContent } from "./normalize";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeMarks(value: unknown): Mark[] {
  if (!Array.isArray(value)) return [];
  const marks: Mark[] = [];
  for (const raw of value) {
    if (!isRecord(raw)) continue;
    const type = raw.type;
    if (type === "bold" || type === "italic" || type === "strike" || type === "code") {
      marks.push({ type });
      continue;
    }
    if (type === "link") {
      const attrs = isRecord(raw.attrs) ? raw.attrs : undefined;
      const href = attrs && typeof attrs.href === "string" ? attrs.href : undefined;
      if (!href || !isAllowedHref(href)) continue;
      const target =
        attrs && (attrs.target === "_blank" || attrs.target === "_self") ? attrs.target : undefined;
      marks.push(target ? { type: "link", attrs: { href, target } } : { type: "link", attrs: { href } });
    }
  }
  return marks;
}

function safeInline(value: unknown): InlineNode | null {
  if (!isRecord(value)) return null;
  if (value.type === "hardBreak") return { type: "hardBreak" };
  if (value.type === "text" && typeof value.text === "string") {
    const text = value.text.trim();
    if (!text) return null;
    const marks = sanitizeMarks(value.marks);
    return marks.length > 0 ? { type: "text", text, marks } : { type: "text", text };
  }
  return null;
}

function safeInlineArray(value: unknown): InlineNode[] {
  if (!Array.isArray(value)) return [];
  return value.map(safeInline).filter((node): node is InlineNode => node !== null);
}

function safeBlockArray(value: unknown): BlockNode[] {
  if (!Array.isArray(value)) return [];
  return value.map(safeBlock).filter((node): node is BlockNode => node !== null);
}

function safeListItemArray(value: unknown): { type: "listItem"; content: BlockNode[] }[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((item) => ({ type: "listItem" as const, content: safeBlockArray(item.content) }));
}

function safeBlock(value: unknown): BlockNode | null {
  if (!isRecord(value)) return null;
  switch (value.type) {
    case "paragraph":
      return { type: "paragraph", content: safeInlineArray(value.content) };
    case "heading": {
      const level = isRecord(value.attrs) ? value.attrs.level : undefined;
      if (level !== 1 && level !== 2 && level !== 3) return null;
      return {
        type: "heading",
        attrs: { level: level as HeadingLevel },
        content: safeInlineArray(value.content),
      };
    }
    case "blockquote":
      return { type: "blockquote", content: safeBlockArray(value.content) };
    case "bulletList":
      return { type: "bulletList", content: safeListItemArray(value.content) };
    case "orderedList": {
      const start =
        isRecord(value.attrs) && typeof value.attrs.start === "number" && value.attrs.start >= 1
          ? value.attrs.start
          : undefined;
      const content = safeListItemArray(value.content);
      return start
        ? { type: "orderedList", attrs: { start }, content }
        : { type: "orderedList", content };
    }
    case "codeBlock": {
      const text = Array.isArray(value.content)
        ? value.content
            .map((child) =>
              isRecord(child) && child.type === "text" && typeof child.text === "string"
                ? child.text
                : "",
            )
            .join("")
        : "";
      return {
        type: "codeBlock",
        attrs: { language: "txt" },
        content: text ? [{ type: "text", text }] : [],
      };
    }
    case "horizontalRule":
      return { type: "horizontalRule" };
    case "image": {
      const attrs = isRecord(value.attrs) ? value.attrs : undefined;
      const src = attrs && typeof attrs.src === "string" ? attrs.src : undefined;
      if (!src || !isAllowedImageSrc(src)) return null;
      const alt = attrs && typeof attrs.alt === "string" ? attrs.alt : "";
      const title = attrs && typeof attrs.title === "string" ? attrs.title : undefined;
      return { type: "image", attrs: title ? { src, alt, title } : { src, alt } };
    }
    default:
      return null;
  }
}

export function assertSafe(input: unknown): DocNode {
  const normalized = normalizeContent(input);
  if (!isRecord(normalized) || normalized.type !== "doc" || !Array.isArray(normalized.content)) {
    return { type: "doc", content: [] };
  }
  return { type: "doc", content: safeBlockArray(normalized.content) };
}
