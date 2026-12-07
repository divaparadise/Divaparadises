export type InvalidCase = { name: string; doc: unknown; expectCode?: string };

export const invalidCases: InvalidCase[] = [
  {
    name: "unknown node",
    doc: { type: "doc", content: [{ type: "script", attrs: { src: "x" } }] },
  },
  {
    name: "unknown mark",
    doc: {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "underline" }] }] },
      ],
    },
  },
  {
    name: "invalid heading level",
    doc: { type: "doc", content: [{ type: "heading", attrs: { level: 4 }, content: [{ type: "text", text: "x" }] }] },
    expectCode: "INVALID_ATTR",
  },
  {
    name: "javascript link",
    doc: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "x", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] },
          ],
        },
      ],
    },
    expectCode: "INVALID_LINK",
  },
  {
    name: "external image",
    doc: { type: "doc", content: [{ type: "image", attrs: { src: "https://evil.example.com/x.png", alt: "x" } }] },
    expectCode: "INVALID_IMAGE",
  },
  {
    name: "data image",
    doc: { type: "doc", content: [{ type: "image", attrs: { src: "data:image/png;base64,AAAA", alt: "x" } }] },
    expectCode: "INVALID_IMAGE",
  },
  {
    name: "event handler attr",
    doc: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x", onclick: "alert(1)" }] }] },
  },
];
