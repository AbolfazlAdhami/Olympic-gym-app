import assert from "node:assert/strict";
import test from "node:test";
import { metricRulerPosition, profileFormValues, profileMetrics, profilePayload, rulerTickSpacing, validateProfile } from "./profile-form";

test("saved measurements populate the sliders and edited values are submitted as integers", () => {
  const saved = {
    userId: "account-1", name: "علی", age: 25, heightCm: 175, weightKg: 72,
    experience: "intermediate", goal: "strength",
  } as const;
  const values = profileFormValues(saved);
  assert.deepEqual(values, {
    name: "علی", age: 25, heightCm: 175, weightKg: 72, experience: "intermediate", goal: "strength",
  });

  const edited = { ...values, name: " علی ", age: 26, heightCm: 178, weightKg: 74 };
  assert.deepEqual(validateProfile(edited), {});
  assert.deepEqual(profilePayload(edited), {
    name: "علی", age: 26, heightCm: 178, weightKg: 74, experience: "intermediate", goal: "strength",
  });
});

test("an older profile can leave weight unset and a saved weight can be cleared", () => {
  const values = profileFormValues({ userId: "member", name: "علی", age: 25, heightCm: 175, experience: "beginner", goal: "strength" });
  assert.equal(values.weightKg, null);
  assert.deepEqual(validateProfile(values), {});
  assert.equal(profilePayload({ ...values, weightKg: null })?.weightKg, null);
  assert.equal(profilePayload({ ...values, weightKg: 75.5 }), null);
});

test("new profiles require explicit measurements and reject invalid slider values", () => {
  const blank = profileFormValues(null);
  assert.deepEqual(Object.keys(validateProfile(blank)), ["name", "age", "heightCm"]);
  assert.equal(profilePayload(blank), null);

  const invalid = { ...blank, name: "علی", age: 25.5, heightCm: 251 };
  assert.deepEqual(Object.keys(validateProfile(invalid)), ["age", "heightCm"]);
  assert.equal(profilePayload(invalid), null);
});

test("the RTL ruler follows the drag, selects the nearest center tick, and clamps both ends", () => {
  const { min, max } = profileMetrics.heightCm;
  assert.equal(metricRulerPosition(175, -rulerTickSpacing, min, max), 174);
  assert.equal(metricRulerPosition(175, rulerTickSpacing, min, max), 176);
  assert.equal(Math.round(metricRulerPosition(175, rulerTickSpacing * 1.75, min, max)), 177);
  assert.equal(metricRulerPosition(min, -rulerTickSpacing, min, max), min);
  assert.equal(metricRulerPosition(max, rulerTickSpacing, min, max), max);
});
