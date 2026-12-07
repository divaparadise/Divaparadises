import { Fragment, type ReactElement, type ReactNode } from "react";

import type { BlockNode, InlineNode, TextNode } from "../types";
import { sanitizeHref, sanitizeImageSrc } from "../url";
import { assertSafe } from "../validate/safe";
import { createSlugger, inlineText } from "./toc";

function renderMarks(node: TextNode, key: string): ReactNode {
  const marks = node.marks ?? [];
  const has = (type: string) => marks.some((mark) => mark.type === type);

  let element: ReactNode = node.text;
  // wrapper order (inner → outer): strike → italic → bold → code → link
  if (has("strike")) element = <s>{element}</s>;
  if (has("italic")) element = <em>{element}</em>;
  if (has("bold")) element = <strong>{element}</strong>;
  if (has("code")) element = <code>{element}</code>;

  const link = marks.find((mark) => mark.type === "link");
  const href = link?.attrs?.href ? sanitizeHref(link.attrs.href) : undefined;
  if (href) {
    const target = link?.attrs?.target;
    element = (
      <a
        href={href}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
      >
        {element}
      </a>
    );
  }

  return <Fragment key={key}>{element}</Fragment>;
}

function renderInline(nodes: InlineNode[] | undefined, prefix: string): ReactNode[] {
  if (!nodes) return [];
  return nodes.map((node, index) => {
    const key = `${prefix}.${index}`;
    if (node.type === "hardBreak") return <br key={key} />;
    return renderMarks(node, key);
  });
}

function renderBlocks(
  blocks: BlockNode[],
  slugger: (text: string) => string,
  prefix: string,
): ReactNode[] {
  return blocks.map((block, index) => renderBlock(block, slugger, `${prefix}.${index}`));
}

function renderBlock(
  block: BlockNode,
  slugger: (text: string) => string,
  key: string,
): ReactNode {
  switch (block.type) {
    case "paragraph":
      return <p key={key}>{renderInline(block.content, key)}</p>;
    case "heading": {
      const id = slugger(inlineText(block.content));
      const inline = renderInline(block.content, key);
      if (block.attrs.level === 1) return <h1 key={key} id={id}>{inline}</h1>;
      if (block.attrs.level === 2) return <h2 key={key} id={id}>{inline}</h2>;
      return <h3 key={key} id={id}>{inline}</h3>;
    }
    case "blockquote":
      return <blockquote key={key}>{renderBlocks(block.content, slugger, key)}</blockquote>;
    case "bulletList":
      return (
        <ul key={key}>
          {block.content.map((item, index) => (
            <li key={`${key}.${index}`}>{renderBlocks(item.content, slugger, `${key}.${index}`)}</li>
          ))}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} start={block.attrs?.start}>
          {block.content.map((item, index) => (
            <li key={`${key}.${index}`}>{renderBlocks(item.content, slugger, `${key}.${index}`)}</li>
          ))}
        </ol>
      );
    case "codeBlock": {
      const code = block.content.map((node) => node.text).join("");
      return (
        <pre key={key}>
          <code>{code}</code>
        </pre>
      );
    }
    case "horizontalRule":
      return <hr key={key} />;
    case "image": {
      const src = sanitizeImageSrc(block.attrs.src);
      if (!src) return null;
      return (
        <figure key={key}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={block.attrs.alt ?? ""}
            title={block.attrs.title ?? undefined}
            loading="lazy"
            decoding="async"
          />
        </figure>
      );
    }
    default:
      return null;
  }
}

export type RichTextProps = {
  doc: unknown;
  /** schema version (ไม่บังคับ — renderer ใช้ sanitize เพื่อความปลอดภัยเสมอ) */
  version?: number;
};

/**
 * Server Component: JSON doc → semantic HTML (whitelist เท่านั้น)
 * - ไม่ใช้ dangerouslySetInnerHTML
 * - unknown node/mark ถูก drop ที่ assertSafe
 */
export function RichText({ doc }: RichTextProps): ReactElement {
  const safe = assertSafe(doc);
  const slugger = createSlugger();
  return <Fragment>{renderBlocks(safe.content, slugger, "doc")}</Fragment>;
}
