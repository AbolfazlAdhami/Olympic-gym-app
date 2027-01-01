import assert from "node:assert/strict";
import { test } from "node:test";
import { readCoachApplication } from "./coach-application";

function applicationForm() {
  const form = new FormData();
  form.set("fullName", "  سارا احمدی  ");
  form.set("city", "تهران");
  form.set("coachingMode", "hybrid");
  form.set("specialty", "تمرین قدرتی");
  form.set("bio", "مربی ورزشکاران مبتدی");
  form.set("experienceYears", "0");
  return form;
}

test("coach signup trims text and accepts zero years without a certificate", () => {
  assert.deepEqual(readCoachApplication(applicationForm()), {
    fullName: "سارا احمدی",
    city: "تهران",
    coachingMode: "hybrid",
    specialty: "تمرین قدرتی",
    bio: "مربی ورزشکاران مبتدی",
    experienceYears: 0,
    certificate: null,
  });
  const form = applicationForm();
  form.set("certificate", "  مدرک مربی‌گری  ");
  assert.equal(readCoachApplication(form)?.certificate, "مدرک مربی‌گری");
});

test("coach signup rejects missing and invalid required details", () => {
  for (const [field, value] of [
    ["experienceYears", ""], ["experienceYears", "61"], ["experienceYears", "1.5"],
    ["city", " "], ["coachingMode", "toString"], ["bio", "a".repeat(601)], ["certificate", "a"],
  ]) {
    const form = applicationForm();
    form.set(field, value);
    assert.equal(readCoachApplication(form), null, field);
  }
});
