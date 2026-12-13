import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveExerciseMediaAsset } from "./exerciseMedia.js";

const mediaBaseUrl = "https://media.example.test/release/media";

test("published relative media paths resolve under the configured HTTPS host", () => {
  const image = resolveExerciseMediaAsset("images/0001-2gPfomN.jpg", mediaBaseUrl);
  const animation = resolveExerciseMediaAsset("videos/0001-2gPfomN.gif", mediaBaseUrl);
  assert.match(image ?? "", /^https:\/\/[^/]+\/.+\/media\/images\/0001-2gPfomN\.jpg$/);
  assert.match(animation ?? "", /^https:\/\/[^/]+\/.+\/media\/videos\/0001-2gPfomN\.gif$/);
});

test("remote media resolver rejects untrusted or escaped paths", () => {
  for (const path of ["https://example.com/image.jpg", "images/../private.jpg", "videos/evil.gif?token=x", "images\\..\\private.jpg", "videos/nested/file.gif"]) {
    assert.equal(resolveExerciseMediaAsset(path, mediaBaseUrl), null, path);
  }
});
