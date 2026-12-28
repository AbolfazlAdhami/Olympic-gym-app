import assert from "node:assert/strict";
import { test } from "node:test";
import { featurePages, isFeaturePageId } from "./feature-pages";

test("feature routes accept the home previews and reject unknown keys", () => {
  assert.deepEqual(Object.keys(featurePages).filter(isFeaturePageId), ["programs", "nutrition", "habits", "progress", "subscription"]);
  assert.equal(isFeaturePageId("unknown"), false);
  assert.equal(isFeaturePageId("__proto__"), false);
  assert.equal(isFeaturePageId(undefined), false);
});
