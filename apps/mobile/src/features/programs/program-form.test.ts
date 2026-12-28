import assert from "node:assert/strict";
import { test } from "node:test";
import { programFormRows, programPayload } from "./program-form";

const row = { exerciseId: "0001", name: "تمرین", day: 2, sets: "۳", reps: "١٢" };

test("program form serializes Persian and Arabic numbers and only sends editable fields", () => {
  assert.deepEqual(programPayload("  برنامه  ", [row]), {
    title: "برنامه", exercises: [{ exerciseId: "0001", day: 2, sets: 3, reps: 12 }],
  });
});

test("program form reopens saved exercises and rejects missing or out-of-range entries", () => {
  assert.deepEqual(programFormRows({ title: "برنامه", updatedAt: "2026-12-28T00:00:00Z", exercises: [{ ...row, sets: 3, reps: 12 }] }), [{ ...row, sets: "3", reps: "12" }]);
  assert.equal(typeof programPayload("برنامه", []), "string");
  assert.equal(typeof programPayload("برنامه", [{ ...row, sets: "" }]), "string");
  assert.equal(typeof programPayload("برنامه", [{ ...row, reps: "۱۰۱" }]), "string");
});
