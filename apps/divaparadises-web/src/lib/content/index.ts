export { LIMITS } from "./limits";
export { CURRENT_VERSION, upgradeToCurrent } from "./version";

export { validateContent } from "./validate/validate";
export { assertSafe } from "./validate/safe";
export { normalizeContent } from "./validate/normalize";
export { docSchema } from "./validate/schema";
export type { ErrorCode, ValidationError, ValidationResult } from "./validate/errors";

export { buildToc, createSlugger, slugify, inlineText } from "./render/toc";
export type { TocItem } from "./render/toc";
export { RichText } from "./render/rich-text";
export type { RichTextProps } from "./render/rich-text";

export {
  isAllowedHref,
  isAllowedImageSrc,
  sanitizeHref,
  sanitizeImageSrc,
} from "./url";

export type {
  BlockNode,
  BulletListNode,
  CodeBlockNode,
  DocNode,
  HardBreakNode,
  HeadingLevel,
  HeadingNode,
  HorizontalRuleNode,
  ImageNode,
  InlineNode,
  LinkMarkAttrs,
  ListItemNode,
  Mark,
  MarkType,
  OrderedListNode,
  ParagraphNode,
  TextNode,
} from "./types";
