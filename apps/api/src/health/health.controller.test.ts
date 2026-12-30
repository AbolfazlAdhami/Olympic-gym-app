import assert from "node:assert/strict";
import test from "node:test";
import { ServiceUnavailableException } from "@nestjs/common";
import { HealthController } from "./health.controller.js";

test("readiness checks the database and reports success", async () => {
  let calls = 0;
  const controller = new HealthController({
    checkConnection: async () => {
      calls += 1;
    },
  });
  assert.deepEqual(await controller.ready(), { status: "ok" });
  assert.equal(calls, 1);
});

test("database failure leaves liveness intact and returns a generic readiness error", async () => {
  const controller = new HealthController({
    checkConnection: async () => {
      throw new Error("private connection details");
    },
  });
  assert.deepEqual(controller.get(), { status: "ok" });
  await assert.rejects(
    () => controller.ready(),
    (error: unknown) => error instanceof ServiceUnavailableException && error.getStatus() === 503 && error.message === "Database unavailable",
  );
});
