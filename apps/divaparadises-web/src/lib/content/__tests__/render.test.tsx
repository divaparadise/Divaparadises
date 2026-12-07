import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { validBasicDoc } from "../fixtures/valid";
import { RichText } from "../render/rich-text";
import { buildToc } from "../render/toc";

test("renders semantic html", () => {
  const html = renderToStaticMarkup(<RichText doc={validBasicDoc} />);
  assert.match(html, /<h1[^>]*id="/);
  assert.match(html, /<p>/);
  assert.match(html, /<blockquote>/);
  assert.match(html, /<ul>/);
  assert.match(html, /<ol start="1">/);
  assert.match(html, /<pre>/);
  assert.match(html, /<hr/);
  assert.match(html, /<img/);
  assert.match(html, /alt="cover"/);
  assert.match(html, /loading="lazy"/);
});

test("toc ids match rendered heading ids", () => {
  const html = renderToStaticMarkup(<RichText doc={validBasicDoc} />);
  const toc = buildToc(validBasicDoc);
  assert.ok(toc.length > 0);
  for (const item of toc) {
    assert.match(html, new RegExp(`id="${item.id}"`));
  }
});

test("unknown nodes are not rendered", () => {
  const html = renderToStaticMarkup(
    <RichText doc={{ type: "doc", content: [{ type: "script", text: "alert(1)" }] }} />,
  );
  assert.doesNotMatch(html, /script/i);
});

test("mark nesting order link > code > bold > italic > strike", () => {
  const doc = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "x",
            marks: [
              { type: "bold" },
              { type: "italic" },
              { type: "link", attrs: { href: "https://example.com" } },
            ],
          },
        ],
      },
    ],
  };
  const html = renderToStaticMarkup(<RichText doc={doc} />);
  assert.match(html, /<a[^>]*href="https:\/\/example\.com"[^>]*><strong><em>x<\/em><\/strong><\/a>/);
});

test("external image is not rendered", () => {
  const html = renderToStaticMarkup(
    <RichText doc={{ type: "doc", content: [{ type: "image", attrs: { src: "https://evil.example.com/x.png", alt: "x" } }] }} />,
  );
  assert.doesNotMatch(html, /<img/);
});
