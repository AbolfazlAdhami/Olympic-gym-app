import assert from "node:assert/strict";
import { after, test } from "node:test";
import { CatalogHttpError, CatalogUnavailableError } from "./catalog.api";
import { createExerciseDetailCache } from "./exercise-detail-cache";

const apiBase = "https://api.example.test";
const mediaBaseUrl = "https://media.example.test/release";
const previousBase = process.env.EXPO_PUBLIC_API_BASE_URL;
process.env.EXPO_PUBLIC_API_BASE_URL = apiBase;
after(() => {
  if (previousBase === undefined) delete process.env.EXPO_PUBLIC_API_BASE_URL;
  else process.env.EXPO_PUBLIC_API_BASE_URL = previousBase;
});

function storageFixture(raw: string | null = null) {
  return {
    read: () => raw,
    write: (value: string) => { raw = value; },
  };
}

function response(data: unknown): Response {
  return Response.json({ success: true, data });
}

function online(input: RequestInfo | URL, name = "تمرین"): Response {
  const path = String(input);
  if (path.endsWith("/release")) return response({ count: 1324, mediaBaseUrl });
  return response({
    id: path.slice(-4), name, category: "chest", body_part: "chest", equipment: "barbell",
    muscle_group: "chest", target: "pectorals", image: "images/a.jpg", gif_url: "videos/a.gif",
    instructions: ["راهنما"], secondary_muscles: [],
  });
}

test("stores details and media origin, falls back from a new cache instance, then refreshes online", async (t) => {
  const storage = storageFixture();
  let outage = false;
  let name = "تمرین";
  t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    if (outage) throw new TypeError("Network request failed");
    return online(input, name);
  });
  const cache = createExerciseDetailCache(storage, () => apiBase);
  const first = await cache.load("0001");
  assert.equal(first.cached, false);

  outage = true;
  const reopened = createExerciseDetailCache(storage, () => apiBase);
  assert.deepEqual(await reopened.load("0001"), { ...first, cached: true });
  assert.equal(reopened.recent()[0].mediaBaseUrl, mediaBaseUrl);
  await assert.rejects(reopened.load("0002"), CatalogUnavailableError);

  outage = false;
  name = "تمرین به‌روز";
  assert.equal((await reopened.load("0001")).cached, false);
  assert.equal(reopened.recent()[0].exercise.name, name);
  assert.equal(reopened.recent().length, 1);
});

test("keeps only the twenty most recently viewed exercises, including offline revisits", async (t) => {
  let outage = false;
  t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    return outage ? new Response(null, { status: 503 }) : online(input);
  });
  const cache = createExerciseDetailCache(storageFixture(), () => apiBase);
  for (let index = 1; index <= 20; index++) await cache.load(String(index).padStart(4, "0"));

  outage = true;
  assert.equal((await cache.load("0001")).cached, true);
  assert.equal(cache.recent()[0].exercise.id, "0001");
  outage = false;
  await cache.load("0021");
  assert.equal(cache.recent().length, 20);
  assert.equal(cache.recent()[0].exercise.id, "0021");
  assert.equal(cache.recent().some(({ exercise }) => exercise.id === "0002"), false);
});

test("removes a confirmed missing exercise even when the release request fails", async (t) => {
  let removed = false;
  t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    if (!removed) return online(input);
    return new Response(null, { status: String(input).endsWith("/release") ? 503 : 404 });
  });
  const cache = createExerciseDetailCache(storageFixture(), () => apiBase);
  await cache.load("0001");
  removed = true;
  await assert.rejects(cache.load("0001"), CatalogHttpError);
  assert.deepEqual(cache.recent(), []);
});

test("ignores unreadable, malformed, or foreign data and allows online viewing if storage fails", async (t) => {
  t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => online(input));
  const storage = storageFixture("{");
  const cache = createExerciseDetailCache(storage, () => apiBase);
  assert.deepEqual(cache.recent(), []);
  storage.write(JSON.stringify({ apiBase, entries: [{ exercise: { id: "0001" }, mediaBaseUrl }] }));
  assert.deepEqual(cache.recent(), []);
  await cache.load("0001");
  assert.deepEqual(createExerciseDetailCache(storage, () => "https://other.example.test").recent(), []);

  const brokenStorage = createExerciseDetailCache({
    read() { throw new Error("read failed"); },
    write() { throw new Error("write failed"); },
  }, () => apiBase);
  assert.equal((await brokenStorage.load("0001")).cached, false);
});
