import assert from "node:assert/strict";
import test from "node:test";
import { profileFormValues, profilePayload, validateProfile } from "./profile-form";

test("saved profile values populate the form and Persian or Arabic digits serialize as integers", () => {
  const saved = {
    userId: "account-1", name: "علی", age: 25, heightCm: 175,
    experience: "intermediate", goal: "strength",
  } as const;
  const values = profileFormValues(saved);
  assert.deepEqual(values, {
    name: "علی", age: "25", heightCm: "175", experience: "intermediate", goal: "strength",
  });

  const edited = { ...values, name: " علی ", age: "۲۶", heightCm: "١٧٨" };
  assert.deepEqual(validateProfile(edited), {});
  assert.deepEqual(profilePayload(edited), {
    name: "علی", age: 26, heightCm: 178, experience: "intermediate", goal: "strength",
  });
});

test("profile validation rejects blank or out of range values and non-decimal numeric syntax", () => {
  const blank = profileFormValues(null);
  assert.deepEqual(Object.keys(validateProfile(blank)), ["name", "age", "heightCm"]);

  const invalid = { ...blank, name: "علی", age: "2e1", heightCm: "۲۵۱" };
  assert.deepEqual(Object.keys(validateProfile(invalid)), ["age", "heightCm"]);
});
