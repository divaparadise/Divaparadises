import assert from "node:assert/strict";
import { test } from "node:test";

import { assertSafe } from "../validate/safe";

test("unknown node is dropped", () => {
  const safe = assertSafe({
    type: "doc",
    content: [
      { type: "script", text: "alert(1)" },
      { type: "paragraph", content: [{ type: "text", text: "ok" }] },
    ],
  });
  assert.equal(safe.content.length, 1);
  assert.equal(safe.content.at(0)?.type, "paragraph");
});

test("javascript link mark is removed", () => {
  const safe = assertSafe({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "x", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] },
        ],
      },
    ],
  });
  const first = safe.content.at(0);
  assert.equal(first?.type, "paragraph");
  if (first && first.type === "paragraph") {
    const text = first.content?.at(0);
    assert.equal(text?.type, "text");
    if (text && text.type === "text") {
      assert.equal(text.marks?.length ?? 0, 0);
    }
  }
});

test("external image is removed", () => {
  const safe = assertSafe({
    type: "doc",
    content: [{ type: "image", attrs: { src: "https://evil.example.com/x.png", alt: "x" } }],
  });
  assert.equal(safe.content.length, 0);
});

test("event handler attribute is dropped", () => {
  const safe = assertSafe({
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text: "x", onclick: "alert(1)" }] }],
  });
  const first = safe.content.at(0);
  if (first && first.type === "paragraph") {
    const text = first.content?.at(0);
    if (text && text.type === "text") {
      assert.equal("onclick" in text, false);
    }
  }
});

test("unknown top-level shape becomes empty doc", () => {
  assert.deepEqual(assertSafe(null), { type: "doc", content: [] });
  assert.deepEqual(assertSafe({ type: "paragraph" }), { type: "doc", content: [] });
});
