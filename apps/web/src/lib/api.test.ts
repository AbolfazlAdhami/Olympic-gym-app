import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { apiRequest } from "./api";

test("the web API client unwraps responses, preserves errors, and refuses redirects", async t => {
  let followed = false;
  const server = createServer(async (request, response) => {
    switch (request.url) {
      case "/api/v1/staff/programs": {
        const body = await Array.fromAsync(request);
        response.writeHead(201, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ success: true, data: {
          token: request.headers.authorization, title: JSON.parse(Buffer.concat(body).toString()).title,
        } }));
        return;
      }
      case "/api/v1/forbidden":
        response.writeHead(403).end();
        return;
      case "/api/v1/redirect":
        response.writeHead(302, { Location: "/unexpected" }).end();
        return;
      default:
        followed = true;
        response.writeHead(404).end();
    }
  });
  await once(server.listen(0, "127.0.0.1"), "listening");
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const originalUrl = process.env.OLYMPIC_API_BASE_URL;
  process.env.OLYMPIC_API_BASE_URL = `http://127.0.0.1:${address.port}/api/v1`;
  t.after(() => {
    if (originalUrl === undefined) delete process.env.OLYMPIC_API_BASE_URL;
    else process.env.OLYMPIC_API_BASE_URL = originalUrl;
  });
  assert.deepEqual(await apiRequest("staff/programs", { method: "POST", token: "test-token", body: { title: "تمرین" } }), {
    status: 201, data: { token: "Bearer test-token", title: "تمرین" },
  });
  assert.deepEqual(await apiRequest("forbidden"), { status: 403, data: null });
  assert.deepEqual(await apiRequest("redirect", { token: "test-token" }), { status: 503, data: null });
  assert.equal(followed, false);
});
