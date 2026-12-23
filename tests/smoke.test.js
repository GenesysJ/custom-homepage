const test = require("node:test");
const assert = require("node:assert/strict");
const { before, after } = require("node:test");
const { createServer } = require("../server");

let server;
let origin;

before(async () => {
  server = createServer({ TRUST_PROXY_HEADERS: "false", PORTAL_DEFAULT_USER: "Test User" });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
});

after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
});

test("homepage and defensive HTTP headers are served", async () => {
  const response = await fetch(origin + "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.match(await response.text(), /ORBIT/);
});

test("assets are served but server source stays private", async () => {
  const css = await fetch(origin + "/styles.css");
  assert.equal(css.status, 200);
  assert.match(css.headers.get("content-type"), /text\/css/);
  assert.equal((await fetch(origin + "/assets/seasonal/spring-day.svg")).status, 200);
  assert.equal((await fetch(origin + "/server.js")).status, 404);
  assert.equal((await fetch(origin + "/assets/..%2Fserver.js")).status, 404);
});

test("session ignores client claims when proxy trust is disabled", async () => {
  const response = await fetch(origin + "/api/session", {
    headers: { "X-Portal-Role": "admin", "X-Portal-User": "Injected" }
  });
  assert.deepEqual(await response.json(), { role: "user", name: "Test User" });
});

test("health endpoint works and non-read methods are rejected", async () => {
  const health = await fetch(origin + "/api/health");
  assert.deepEqual(await health.json(), { status: "ok", service: "orbit-nas-portal" });
  const denied = await fetch(origin + "/", { method: "POST" });
  assert.equal(denied.status, 405);
});

test("trusted proxy session is opt-in", async () => {
  const trusted = createServer({ TRUST_PROXY_HEADERS: "true", PORTAL_DEFAULT_USER: "fallback" });
  await new Promise(resolve => trusted.listen(0, "127.0.0.1", resolve));
  try {
    const response = await fetch("http://127.0.0.1:" + trusted.address().port + "/api/session", {
      headers: { "X-Portal-Role": "admin", "X-Portal-User": "NAS Admin" }
    });
    assert.deepEqual(await response.json(), { role: "admin", name: "NAS Admin" });
  } finally {
    await new Promise(resolve => trusted.close(resolve));
  }
});
