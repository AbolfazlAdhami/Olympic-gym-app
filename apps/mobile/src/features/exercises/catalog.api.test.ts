import assert from "node:assert/strict";
import test from "node:test";
import { getCatalogExercise, listCatalogExercises, listRelatedExercises, loadCatalogRelease } from "./catalog.api";

const previousBase = process.env.EXPO_PUBLIC_API_BASE_URL;
process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.test";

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
    if (previousBase === undefined) delete process.env.EXPO_PUBLIC_API_BASE_URL;
    else process.env.EXPO_PUBLIC_API_BASE_URL = previousBase;
  }
});

test("invalid exercise IDs never reach the network", async () => {
  await assert.rejects(getCatalogExercise("../users"), /نامعتبر/);
  await assert.rejects(listRelatedExercises("../users"), /نامعتبر/);
});

test("related exercises use the selected exercise ID and map the returned summaries", async (t) => {
  const previous = process.env.EXPO_PUBLIC_API_BASE_URL;
  process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.test";
  t.after(() => {
    if (previous === undefined) delete process.env.EXPO_PUBLIC_API_BASE_URL;
    else process.env.EXPO_PUBLIC_API_BASE_URL = previous;
  });
  t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    assert.equal(String(input), "https://api.example.test/api/v1/catalog/exercises/0001/related");
    return Response.json({ success: true, data: [{
      id: "0002", name: "تمرین", category: "chest", body_part: "chest", equipment: "barbell",
      muscle_group: "chest", target: "pectorals", image: "images/a.jpg", gif_url: "videos/a.gif",
    }] });
  });

  const [item] = await listRelatedExercises("0001");
  assert.deepEqual([item.id, item.bodyPart, item.gifUrl], ["0002", "chest", "videos/a.gif"]);
});
