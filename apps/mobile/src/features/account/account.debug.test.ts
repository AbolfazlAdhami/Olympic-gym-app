import assert from "node:assert/strict";
import { test } from "node:test";
import { accountResponseDiagnostics } from "./account.debug";

test("account diagnostics only retain a valid request ID and known validation field names", () => {
  const requestId = "73aaac77-d3fc-47d1-92dd-792069e49c91";
  assert.deepEqual(accountResponseDiagnostics({
    data: { accessToken: "test-secret", phone: "test-value" },
    error: { message: "test-value", details: ["phone", "password", "test-value", 123, "code"] },
    metadata: { requestId },
  }), { requestId, validationFields: ["phone", "password", "code"] });

  assert.deepEqual(accountResponseDiagnostics({ metadata: { requestId: "test-secret" } }), {
    requestId: undefined, validationFields: undefined,
  });
  assert.deepEqual(accountResponseDiagnostics(null), {});
});
