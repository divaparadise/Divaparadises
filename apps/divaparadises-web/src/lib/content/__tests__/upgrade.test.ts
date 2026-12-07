import assert from "node:assert/strict";
import { test } from "node:test";

import { legacyDocV0, versionTooNew } from "../fixtures/upgrade";
import { validateContent } from "../validate/validate";
import { CURRENT_VERSION, upgradeToCurrent } from "../version";

test("upgradeToCurrent moves legacy v0 to current", () => {
  const result = upgradeToCurrent(legacyDocV0, 0);
  assert.equal(result.version, CURRENT_VERSION);
});

test("validate legacy doc at version 0 passes", () => {
  const result = validateContent(legacyDocV0, 0);
  assert.equal(result.ok, true);
});

test("version newer than current fails safely", () => {
  const result = validateContent(legacyDocV0, versionTooNew);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.errors.at(0)?.code, "INVALID_VERSION");
  }
});

test("negative version fails", () => {
  assert.equal(validateContent(legacyDocV0, -1).ok, false);
});
