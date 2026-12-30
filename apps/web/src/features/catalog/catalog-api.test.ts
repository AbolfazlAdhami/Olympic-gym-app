import assert from "node:assert/strict";
import { test } from "node:test";
import { pageSize, readCatalog, readCatalogFilters } from "./catalog-api";

test("normalizes catalog filters and bounds the API offset", () => {
  assert.deepEqual(readCatalogFilters({ q: "  پرس  ", page: "2" }), { search: "پرس", page: 2 });
  assert.deepEqual(readCatalogFilters({ q: ["first", "second"], page: "-2" }), { search: "", page: 1 });
  assert.equal(readCatalogFilters({ q: "x".repeat(101) }).search.length, 100);
  assert.ok((readCatalogFilters({ page: "9999999999999999999999" }).page - 1) * pageSize <= 100_000);
});

test("loads the public release and forwards Persian search and pagination", async () => {
  const release = { releaseId: "a".repeat(40), schemaVersion: 1, count: 15, sha256: "b".repeat(64) };
  const page = { items: [{ id: "0001", name: "پرس سینه", body_part: "سینه", equipment: "هالتر" }], total: 15 };

  const result = await readCatalog("پرس & هالتر", 2, async (input, options) => {
    const url = new URL(String(input));
    assert.equal(options?.cache, "no-store");
    if (url.pathname.endsWith("/catalog/release")) return Response.json({ success: true, data: release });
    assert.ok(url.pathname.endsWith("/catalog/exercises"));
    assert.equal(url.searchParams.get("search"), "پرس & هالتر");
    assert.equal(url.searchParams.get("offset"), String(pageSize));
    assert.equal(url.searchParams.get("limit"), String(pageSize));
    return Response.json({ success: true, data: page });
  });

  assert.deepEqual(result, [release, page]);
});

test("handles malformed data and failed requests independently", async () => {
  const result = await readCatalog("", 1, async (input) => {
    if (String(input).endsWith("/catalog/release")) throw new TypeError("fetch failed");
    return Response.json({ success: true, data: { items: [null], total: 1 } });
  });

  assert.deepEqual(result, [null, null]);
});
