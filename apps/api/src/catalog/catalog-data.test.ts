import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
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

test("every published catalog asset exists and mobile seed matches the API catalog", () => {
  const catalogPath = defaultCatalogPath();
  const { exercises } = loadCatalog(catalogPath);
  const root = resolve(dirname(catalogPath), "..");
  const mobileCatalog = JSON.parse(readFileSync(resolve(root, "apps/mobile/assets/data/exercises.fa.json"), "utf8")) as unknown;
  assert.deepEqual(mobileCatalog, exercises, "mobile seed must retain the published IDs and media paths");

  const missing = exercises.flatMap(({ id, image, gif_url }) =>
    [image, gif_url].filter(path => !existsSync(resolve(root, "media", path))).map(path => `${id}: ${path}`));
  assert.deepEqual(missing, [], "catalog must not refer to missing media files");
});
