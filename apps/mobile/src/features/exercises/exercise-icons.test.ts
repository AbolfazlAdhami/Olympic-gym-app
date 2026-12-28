import assert from "node:assert/strict";
import test from "node:test";
import { findIconSvg } from "@gym-app/exercise-icons";
import { EQUIPMENT_VALUES, MUSCLE_GROUPS, SECONDARY_MUSCLES, TARGETS } from "@gym-app/shared";

test("the icon pack covers the shared exercise taxonomy in both mobile themes", () => {
  const categories = [
    ["equipment", EQUIPMENT_VALUES], ["target", TARGETS],
    ["muscleGroup", MUSCLE_GROUPS], ["secondaryMuscle", SECONDARY_MUSCLES],
  ] as const;
  for (const [category, values] of categories) {
    for (const value of values) {
      for (const theme of ["light", "dark"] as const) {
        assert.ok(findIconSvg(category, value, theme)?.startsWith("<svg"), `${theme}: ${category}/${value}`);
      }
    }
  }
});

test("unknown catalog values have no SVG so the mobile UI can use its generic icon", () => {
  assert.equal(findIconSvg("equipment", "unknown"), undefined);
  assert.equal(findIconSvg("target", "__proto__"), undefined);
});
