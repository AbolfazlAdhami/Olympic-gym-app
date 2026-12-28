import assert from "node:assert/strict";
import test from "node:test";
import { CatalogUnavailableError, getCatalogExercise, listCatalogExercises, listRelatedExercises, loadCatalogRelease, type CatalogListItem } from "./catalog.api";

const previousBase = process.env.EXPO_PUBLIC_API_BASE_URL;
test.beforeEach(() => { process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.test"; });
test.afterEach(() => {
  if (previousBase === undefined) delete process.env.EXPO_PUBLIC_API_BASE_URL;
  else process.env.EXPO_PUBLIC_API_BASE_URL = previousBase;
});

const source = { id: "0001", category: "chest", target: "pectorals", muscleGroup: "chest", equipment: "barbell" } satisfies Partial<CatalogListItem>;

test("catalog requests use API pagination and map published field names", async () => {
  const previousFetch = globalThis.fetch;
  const urls: string[] = [];
  globalThis.fetch = async (input) => {
    urls.push(String(input));
    const data = String(input).includes("/release")
      ? { count: 1324, mediaBaseUrl: "https://media.example.test" }
      : String(input).includes("/exercises/0001")
        ? { id: "0001", name: "حرکت", category: "chest", body_part: "chest", equipment: "barbell", muscle_group: "pectorals", target: "pectorals", image: "images/a.jpg", gif_url: "videos/a.gif", instructions: ["اجرا"], secondary_muscles: [] }
        : { items: [{ id: "0001", name: "حرکت", category: "chest", body_part: "chest", equipment: "barbell", muscle_group: "pectorals", target: "pectorals", image: "images/a.jpg", gif_url: "videos/a.gif" }], total: 14, offset: 10, limit: 5 };
    return new Response(JSON.stringify({ success: true, data }), { status: 200 });
  };
  try {
    const release = await loadCatalogRelease();
    const page = await listCatalogExercises({ offset: 10, limit: 5, search: "پرس", category: "chest" });
    const detail = await getCatalogExercise("0001");
    assert.equal(release.mediaBaseUrl, "https://media.example.test");
    assert.deepEqual([page.total, page.offset, page.items[0].bodyPart], [14, 10, "chest"]);
    assert.deepEqual(detail.instructions, ["اجرا"]);
    assert.match(urls[1], /offset=10&limit=5&search=/);
    assert.match(urls[1], /category=chest/);
    assert.equal(urls[2], "https://api.example.test/api/v1/catalog/exercises/0001");
  } finally {
    globalThis.fetch = previousFetch;
  }
});

test("invalid exercise IDs never reach the network", async () => {
  await assert.rejects(getCatalogExercise("../users"), /نامعتبر/);
  await assert.rejects(listRelatedExercises({ ...source, id: "../users" }), /نامعتبر/);
});

test("related exercises use the selected exercise ID and map the returned summaries", async (t) => {
  t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    assert.equal(String(input), "https://api.example.test/api/v1/catalog/exercises/0001/related");
    return Response.json({ success: true, data: [{
      id: "0002", name: "تمرین", category: "chest", body_part: "chest", equipment: "barbell",
      muscle_group: "chest", target: "pectorals", image: "images/a.jpg", gif_url: "videos/a.gif",
    }] });
  });

  const [item] = await listRelatedExercises(source);
  assert.deepEqual([item.id, item.bodyPart, item.gifUrl], ["0002", "chest", "videos/a.gif"]);
});

test("falls back to ranked category results when the running API has no related route", async (t) => {
  const summary = {
    id: "0001", name: "تمرین", category: "chest", body_part: "chest", equipment: "barbell",
    muscle_group: "chest", target: "pectorals", image: "images/a.jpg", gif_url: "videos/a.gif",
  };
  const items = [
    summary,
    ...["0002", "0003", "0004", "0005", "0006", "0007"].map((id) => ({ ...summary, id, target: "triceps" })),
    { ...summary, id: "0008", equipment: "dumbbell" },
  ];
  const fetchMock = t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    if (String(input).endsWith("/related")) {
      return Response.json({ success: false, error: { code: "NOT_FOUND" } }, { status: 404 });
    }
    assert.equal(String(input), "https://api.example.test/api/v1/catalog/exercises?offset=0&limit=100&category=chest");
    return Response.json({ success: true, data: { items, total: items.length, offset: 0, limit: 100 } });
  });

  assert.deepEqual((await listRelatedExercises(source)).map(({ id }) => id), ["0008", "0002", "0003", "0004", "0005", "0006"]);
  assert.equal(fetchMock.mock.callCount(), 2);
});

test("an unavailable related endpoint preserves the retryable fetch error", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
  await assert.rejects(listRelatedExercises(source), CatalogUnavailableError);
  assert.equal(fetchMock.mock.callCount(), 1);
});
