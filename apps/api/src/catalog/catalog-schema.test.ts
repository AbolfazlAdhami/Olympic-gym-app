import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultCatalogPath, loadCatalog } from "./catalog-data.js";
import { validateSeedCatalog } from "./catalog-schema.js";

test("published Persian exercise data satisfies the seed schema", () => {
  const { exercises } = loadCatalog(defaultCatalogPath());
  assert.doesNotThrow(() => validateSeedCatalog(exercises));
});

test("seed validation rejects unknown classifications and mismatched media IDs", () => {
  const [exercise] = loadCatalog(defaultCatalogPath()).exercises;
  assert.throws(() => validateSeedCatalog([{ ...exercise, equipment: "unknown" }]), /schema mismatch/);
  assert.throws(() => validateSeedCatalog([{ ...exercise, media_id: "abcdefg" }]), /mismatched media path/);
});
