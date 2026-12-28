import assert from "node:assert/strict";
import { test } from "node:test";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { CatalogController } from "./catalog.controller.js";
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

test("related exercises prioritize the target and matching equipment, then fall back to muscle group or body part", () => {
  const service = new CatalogService();
  const catalog = service.list({ offset: 0, limit: 2000 }).items;
  const source = catalog.find((item) => catalog.filter((candidate) => candidate.target === item.target).length === 2);
  assert.ok(source);

  const related = service.related(source.id);
  assert.equal(related.length, 6);
  assert.equal(related[0].target, source.target);
  assert.equal(related.filter((item) => item.target === source.target).length, 1);
  assert.equal(new Set(related.map(({ id }) => id)).size, related.length);
  for (const item of related) {
    assert.notEqual(item.id, source.id);
    assert.equal(item.image, service.get(item.id).image);
    assert.ok(item.target === source.target || item.muscle_group === source.muscle_group || item.body_part === source.body_part);
  }

  const common = service.get("0001");
  const commonRelated = service.related(common.id);
  assert.ok(commonRelated.every((item) => item.target === common.target));
  assert.equal(commonRelated[0].equipment, common.equipment);
  assert.deepEqual(service.related(common.id), commonRelated);
});

test("related exercise route rejects malformed and unknown source IDs", () => {
  const controller = new CatalogController(new CatalogService());
  assert.throws(() => controller.related("12345"), BadRequestException);
  assert.throws(() => controller.related("9999"), NotFoundException);
});

test("catalog search normalizes Persian spelling and combines words with both filters before pagination", () => {
  const service = new CatalogService();
  const filters = { category: "chest", equipment: "barbell", search: "سِينه پُرس" };
  const page = service.list({ ...filters, offset: 0, limit: 100 });
  assert.ok(page.items.some((item) => item.id === "0025"));
  assert.ok(page.items.every((item) => item.category === "chest" && item.equipment === "barbell"));
  const second = service.list({ ...filters, offset: 1, limit: 1 });
  assert.equal(second.total, page.total);
  assert.equal(second.items[0].id, page.items[1].id);
  assert.equal(service.list({ ...filters, search: "پرس‌سينه", offset: 0, limit: 100 }).total, page.total);
});

test("catalog search accepts localized IDs and English terms", () => {
  const service = new CatalogService();
  const query = { offset: 0, limit: 30 };
  assert.deepEqual(service.list({ ...query, search: "۰٠۲۵" }).items.map((item) => item.id), ["0025"]);
  assert.ok(service.list({ ...query, search: "Bench BARBELL" }).items.some((item) => item.id === "0025"));
  assert.equal(service.list({ ...query, search: "۰۰۲۵", category: "waist" }).total, 0);
});
