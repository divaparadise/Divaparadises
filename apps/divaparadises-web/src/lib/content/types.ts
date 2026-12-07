/** Content Engine — ProseMirror/Tiptap-compatible type contracts (whitelist) */

export type MarkType = "bold" | "italic" | "strike" | "code" | "link";

export type LinkMarkAttrs = {
  href: string;
  target?: "_self" | "_blank";
};

export type Mark = {
  type: MarkType;
  attrs?: LinkMarkAttrs;
};

export type TextNode = {
  type: "text";
  text: string;
  marks?: Mark[];
};

export type HardBreakNode = { type: "hardBreak" };

export type HeadingLevel = 1 | 2 | 3;

export type HeadingNode = {
  type: "heading";
  attrs: { level: HeadingLevel };
  content?: InlineNode[];
};

export type ParagraphNode = {
  type: "paragraph";
  content?: InlineNode[];
};

export type BlockquoteNode = {
  type: "blockquote";
  content: BlockNode[];
};

export type ListItemNode = {
  type: "listItem";
  content: BlockNode[];
};

export type BulletListNode = {
  type: "bulletList";
  content: ListItemNode[];
};

export type OrderedListNode = {
  type: "orderedList";
  attrs?: { start?: number };
  content: ListItemNode[];
};

export type CodeBlockNode = {
  type: "codeBlock";
  attrs?: { language?: "txt" };
  content: TextNode[];
};

export type HorizontalRuleNode = { type: "horizontalRule" };

export type ImageNode = {
  type: "image";
  attrs: { src: string; alt?: string; title?: string | null };
};

export type InlineNode = TextNode | HardBreakNode;

export type BlockNode =
  | ParagraphNode
  | HeadingNode
  | BlockquoteNode
  | BulletListNode
  | OrderedListNode
  | CodeBlockNode
  | HorizontalRuleNode
  | ImageNode;

export type DocNode = {
  type: "doc";
  content: BlockNode[];
};
