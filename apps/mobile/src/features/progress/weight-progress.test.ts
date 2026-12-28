import assert from "node:assert/strict";
import test from "node:test";
import { weightTrend } from "./weight-progress";

test("weight trend preserves date spacing and calculates the net change in kilograms", () => {
  const trend = weightTrend([
    { day: "2026-12-29", weightKg: 75 },
    { day: "2026-12-28", weightKg: 76 },
    { day: "2026-12-25", weightKg: 78 },
  ]);
  assert.equal(trend?.change, -3);
  assert.deepEqual(trend?.points.map(({ x }) => x), [0, 0.75, 1]);
  assert.equal(weightTrend([{ day: "2026-12-29", weightKg: 75 }]), null);
});
