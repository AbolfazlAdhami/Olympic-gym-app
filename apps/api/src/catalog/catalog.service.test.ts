import assert from "node:assert/strict";
import { test } from "node:test";
import { NotFoundException } from "@nestjs/common";
import { CatalogService } from "./catalog.service.js";

test("release metadata and paginated catalog retain stable exercise identity", () => {
  const service = new CatalogService();
  const release = service.release();
  const first = service.list({ offset: 0, limit: 1 });
  const next = service.list({ offset: 1, limit: 1 });

  assert.equal(first.total, release.count);
  assert.equal(first.releaseId, release.releaseId);
  assert.equal(first.items.length, 1);
  assert.equal(next.items.length, 1);
  assert.notEqual(first.items[0].id, next.items[0].id);
  assert.equal(service.get(first.items[0].id).image, first.items[0].image);
  assert.equal(service.get(first.items[0].id).gif_url, first.items[0].gif_url);
  assert.deepEqual(service.list({ offset: release.count, limit: 30 }).items, []);
  assert.throws(() => service.get("9999"), NotFoundException);
});
