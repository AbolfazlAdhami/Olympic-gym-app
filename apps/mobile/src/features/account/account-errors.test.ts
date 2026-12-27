import assert from "node:assert/strict";
import { test } from "node:test";
import { miniSerializeError } from "@reduxjs/toolkit";
import { AccountNetworkError, accountErrorMessage } from "./account-errors";

test("the network error stays actionable after Redux serializes the rejection", () => {
  const error = new AccountNetworkError();
  assert.equal(accountErrorMessage(miniSerializeError(error), "fallback"), error.message);
  assert.equal(accountErrorMessage({ code: "UNEXPECTED", message: "raw data" }, "fallback"), "fallback");
});
