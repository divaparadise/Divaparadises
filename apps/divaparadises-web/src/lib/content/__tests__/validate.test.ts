import assert from "node:assert/strict";
import { test } from "node:test";

import { deepListDoc, emptyDoc } from "../fixtures/edge";
import { invalidCases } from "../fixtures/invalid";
import { validBasicDoc, validLinkedDoc } from "../fixtures/valid";
import { validateContent } from "../validate/validate";

test("valid basic doc passes", () => {
  assert.equal(validateContent(validBasicDoc).ok, true);
});

test("valid linked doc passes", () => {
  assert.equal(validateContent(validLinkedDoc).ok, true);
});

test("empty doc passes", () => {
  assert.equal(validateContent(emptyDoc).ok, true);
});

test("all invalid fixtures fail", () => {
  for (const item of invalidCases) {
    const result = validateContent(item.doc);
    assert.equal(result.ok, false, `expected fail: ${item.name}`);
  }
});

test("invalid fixtures return expected code", () => {
  for (const item of invalidCases) {
    if (!item.expectCode) continue;
    const result = validateContent(item.doc);
    assert.equal(result.ok, false, item.name);
    if (!result.ok) {
      assert.ok(
        result.errors.some((error) => error.code === item.expectCode),
        `${item.name} expected ${item.expectCode}, got ${result.errors.map((error) => error.code).join(",")}`,
      );
    }
  }
});

test("deep nested list exceeds limit", () => {
  const result = validateContent(deepListDoc);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.some((error) => error.code === "LIMIT_EXCEEDED"));
  }
});

test("non-doc input fails", () => {
  assert.equal(validateContent({ type: "paragraph" }).ok, false);
  assert.equal(validateContent(null).ok, false);
});
