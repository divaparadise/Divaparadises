import type { DocNode } from "../types";

export const validBasicDoc: DocNode = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "บทที่ 1" }] },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Hello " },
        { type: "text", text: "world", marks: [{ type: "bold" }] },
        { type: "hardBreak" },
        { type: "text", text: "line2" },
      ],
    },
    { type: "blockquote", content: [{ type: "paragraph", content: [{ type: "text", text: "quote" }] }] },
    {
      type: "bulletList",
      content: [
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "item1" }] }] },
      ],
    },
    {
      type: "orderedList",
      attrs: { start: 1 },
      content: [
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "first" }] }] },
      ],
    },
    { type: "codeBlock", attrs: { language: "txt" }, content: [{ type: "text", text: "code()" }] },
    { type: "horizontalRule" },
    { type: "image", attrs: { src: "/novel-covers/cover.webp", alt: "cover" } },
  ],
};

export const validLinkedDoc: DocNode = {
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [
        {
          type: "text",
          text: "link",
          marks: [{ type: "link", attrs: { href: "https://example.com", target: "_blank" } }],
        },
      ],
    },
  ],
};
