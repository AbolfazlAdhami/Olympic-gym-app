import assert from "node:assert/strict";
import { test } from "node:test";
import { PhoneVerificationService } from "./phone-verification.service.js";
import type { UsersRepository } from "../users/users.repository.js";

test("terminal code is single-use, limited, expiring, and development-only", async () => {
  const priorDriver = process.env.PHONE_VERIFICATION_DRIVER;
  const priorNodeEnv = process.env.NODE_ENV;
  const originalInfo = console.info;
  const originalNow = Date.now;
  const user = { id: "account-id", phoneE164: "+989123456789", phoneVerifiedAt: null as Date | null,
    createdAt: new Date(), updatedAt: new Date() };
  let output = "";
  let now = 1_000_000;
  try {
    process.env.PHONE_VERIFICATION_DRIVER = "terminal";
    process.env.NODE_ENV = "development";
    console.info = (message: string) => { output = message; };
    Date.now = () => now;
    const repository = {
      async findById(id: string) { return id === user.id ? user : null; },
      async markPhoneVerified(id: string) { if (id !== user.id) return null; user.phoneVerifiedAt = new Date(now); return user; },
    } as UsersRepository;
    const service = new PhoneVerificationService(repository);
    await service.request(user.id);
    assert.doesNotMatch(output, /\+989123456789/);
    const code = output.match(/code=(\d{6})$/)?.[1];
    assert.ok(code);
    await assert.rejects(service.request(user.id), { status: 429 });
    for (let attempt = 0; attempt < 5; attempt++) await assert.rejects(service.verify(user.id, "999999" === code ? "000000" : "999999"));
    await assert.rejects(service.verify(user.id, code));
    now += 60_001;
    await service.request(user.id);
    const nextCode = output.match(/code=(\d{6})$/)?.[1];
    assert.ok(nextCode);
    now += 600_001;
    await assert.rejects(service.verify(user.id, nextCode));
    await service.request(user.id);
    const lastCode = output.match(/code=(\d{6})$/)?.[1];
    assert.ok(lastCode);
    const verified = await service.verify(user.id, lastCode);
    assert.ok(verified.phoneVerifiedAt);
    await assert.rejects(service.verify(user.id, lastCode));
    process.env.NODE_ENV = "production";
    await assert.rejects(service.request(user.id), { status: 503 });
    await assert.rejects(service.verify(user.id, lastCode), { status: 503 });
  } finally {
    console.info = originalInfo;
    Date.now = originalNow;
    if (priorDriver === undefined) delete process.env.PHONE_VERIFICATION_DRIVER; else process.env.PHONE_VERIFICATION_DRIVER = priorDriver;
    if (priorNodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = priorNodeEnv;
  }
});
