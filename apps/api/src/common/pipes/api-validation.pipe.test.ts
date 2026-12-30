import assert from "node:assert/strict";
import { test } from "node:test";
import { HttpException } from "@nestjs/common";
import { SignupDto } from "../../auth/dto/credentials.dto.js";
import { ConfirmPhoneDto } from "../../auth/dto/confirm-phone.dto.js";
import { StaffProgramSearchDto } from "../../staff/staff.dto.js";
import { SaveProfileDto } from "../../users/dto/save-profile.dto.js";
import { createApiValidationPipe } from "./api-validation.pipe.js";

const pipe = createApiValidationPipe();
const body = (metatype: new () => object, value: unknown) => pipe.transform(value, { type: "body", metatype });

test("accepts bounded staff pagination and rejects malformed or repeated query values", async () => {
  const search = (value: unknown) => pipe.transform(value, { type: "query", metatype: StaffProgramSearchDto });
  const query: StaffProgramSearchDto = await search({ q: "توان", offset: "100000", limit: "50" });
  assert.equal(query.q, "توان");
  assert.equal(query.offset, 100_000);
  assert.equal(query.limit, 50);
  for (const invalid of [{ offset: "-1" }, { offset: "100001" }, { limit: "0" }, { limit: "51" },
    { limit: "1e1" }, { limit: "" }, { limit: "1.5" }, { offset: ["1", "2"] }]) {
    await assert.rejects(search(invalid), { status: 400 });
  }
});

test("accepts Persian phone and code inputs without implicit coercion", async () => {
  const signup = await body(SignupDto, { phone: "۰۹۱۲۳۴۵۶۷۸۹", password: "a-long-password" }) as SignupDto;
  assert.equal(signup.phone, "۰۹۱۲۳۴۵۶۷۸۹");
  const confirmation = await body(ConfirmPhoneDto, { code: "۱۲۳۴۵۶" }) as ConfirmPhoneDto;
  assert.equal(confirmation.code, "۱۲۳۴۵۶");
});

test("rejects extra fields and never reflects submitted secret values", async () => {
  const submittedPassword = "sensitive-password-123";
  await assert.rejects(body(SignupDto, { phone: "09123456789", password: submittedPassword, role: "admin" }),
    (error: unknown) => {
      assert.ok(error instanceof HttpException);
      assert.equal(error.getStatus(), 400);
      const response = error.getResponse();
      assert.ok(typeof response === "object" && response !== null);
      assert.deepEqual((response as { details: string[] }).details, ["role"]);
      assert.doesNotMatch(JSON.stringify(response), new RegExp(submittedPassword));
      return true;
    });
  await assert.rejects(body(SignupDto, { phone: 9123456789, password: submittedPassword }));
  await assert.rejects(body(SignupDto, { phone: "09123456789", password: 123456789012 }));
  await assert.rejects(body(SignupDto, null));
});

test("profile DTO rejects numeric strings, unknown goals and unexpected fields", async () => {
  const valid = { name: "جواد", age: 25, heightCm: 180, experience: "beginner", goal: "muscle_gain" };
  assert.equal((await body(SaveProfileDto, valid) as SaveProfileDto).heightCm, 180);
  await assert.rejects(body(SaveProfileDto, { ...valid, age: "25" }));
  await assert.rejects(body(SaveProfileDto, { ...valid, goal: "injury_treatment" }));
  await assert.rejects(body(SaveProfileDto, { ...valid, userId: "another-user" }));
});
