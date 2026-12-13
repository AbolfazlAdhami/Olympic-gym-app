import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizePhone, validatePassword, hashPassword, verifyPassword } from "../utils/credentials.js";

test("normalizes Persian and Arabic digits to one account number", () => {
  assert.equal(normalizePhone("۰۹۱۲ ۳۴۵ ۶۷۸۹"), "+989123456789");
  assert.equal(normalizePhone("٠٩١٢٣٤٥٦٧٨٩"), "+989123456789");
  assert.equal(normalizePhone("0098-912-345-6789"), "+989123456789");
  assert.equal(normalizePhone("+989123456789"), "+989123456789");
  for (const invalid of ["091234", "00000", "+0000000000", "09123456789;DROP TABLE users", null]) {
    assert.throws(() => normalizePhone(invalid));
  }
});

test("password hashes use individual salts and reject wrong or malformed credentials", async () => {
  const password = validatePassword("a-long-unique-password");
  const first = await hashPassword(password);
  const second = await hashPassword(password);
  assert.notEqual(first, second);
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("a-different-password", first), false);
  assert.equal(await verifyPassword(password, "malformed"), false);
  assert.throws(() => validatePassword("short"));
});
