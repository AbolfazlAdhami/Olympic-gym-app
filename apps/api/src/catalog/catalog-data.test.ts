import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultCatalogPath, loadCatalog, parseCatalog } from "./catalog-data.js";

test("published catalog has unique IDs and safe media paths", () => {
  const { exercises, checksum } = loadCatalog(defaultCatalogPath());
  assert.equal(exercises.length, 1324);
  assert.match(checksum, /^[a-f0-9]{64}$/);
  assert.equal(new Set(exercises.map(item => item.id)).size, exercises.length);
});

test("rejects duplicate IDs and path traversal", () => {
  const example = loadCatalog(defaultCatalogPath()).exercises[0];
  assert.throws(() => parseCatalog([example, example]), /invalid or duplicate/);
  assert.throws(() => parseCatalog([{ ...example, image: "images/../secret.jpg" }]), /invalid or duplicate/);
});
