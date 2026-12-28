import assert from "node:assert/strict";
import { test } from "node:test";
import { canEnterApp } from "./account-access";

const user = { id: "member-1", phoneE164: "+989120000000", phoneVerifiedAt: null };

test("V1 app access accepts a ready session before phone verification", () => {
  assert.equal(canEnterApp({ status: "ready", user }), true);
  assert.equal(canEnterApp({
    status: "ready",
    user: { ...user, phoneVerifiedAt: "2026-12-28T00:00:00Z" },
  }), true);
});

test("signed-out, unrestored, and failed sessions cannot open protected routes", () => {
  assert.equal(canEnterApp({ status: "ready", user: null }), false);
  assert.equal(canEnterApp({ status: "idle", user: null }), false);
  assert.equal(canEnterApp({ status: "loading", user }), false);
  assert.equal(canEnterApp({ status: "error", user }), false);
});
