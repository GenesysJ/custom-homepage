"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { before, after } = require("node:test");
const { createServer, normalizeName } = require("../server");

let server;
let origin;

async function listen(instance) {
  await new Promise(resolve => instance.listen(0, "127.0.0.1", resolve));
  return "http://127.0.0.1:" + instance.address().port;
}

async function close(instance) {
  if (instance?.listening) await new Promise(resolve => instance.close(resolve));
}

before(async () => {
  server = createServer({
    TRUST_PROXY_HEADERS: "false",
    PORTAL_DEFAULT_USER: "Test User"
  });
  origin = await listen(server);
});

after(async () => close(server));

test("HTTP server bounds slow clients and persistent connections", () => {
  assert.equal(server.headersTimeout, 10_000);
  assert.equal(server.requestTimeout, 30_000);
  assert.equal(server.keepAliveTimeout, 5_000);
  assert.equal(server.maxHeadersCount, 50);
  assert.equal(server.maxRequestsPerSocket, 1_000);
});

test("front-end avoids large blur surfaces and backdrop filters", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  assert.doesNotMatch(css, /filter:\\s*blur\\(100px\\)/);
  assert.doesNotMatch(css, /backdrop-filter:/);
});

test("Docker deployment defines conservative resource ceilings", () => {
  const compose = fs.readFileSync(path.join(__dirname, "..", "docker-compose.yml"), "utf8");
  const dockerfile = fs.readFileSync(path.join(__dirname, "..", "Dockerfile"), "utf8");
  assert.match(compose, /cpus:\\s*["']?0\\.50/);
  assert.match(compose, /mem_limit:\\s*128m/);
  assert.match(compose, /pids_limit:\\s*64/);
  assert.match(dockerfile, /NODE_OPTIONS=--max-old-space-size=64/);
  assert.doesNotMatch(dockerfile, /COPY --chown=node:node \\. \\./);
});

test("homepage is served with defensive response headers", async () => {
  const response = await fetch(origin + "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("cross-origin-resource-policy"), "same-origin");
  assert.match(response.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  assert.match(await response.text(), /ORBIT/);
});

test("static resources use revalidation while APIs are never cached", async () => {
  const html = await fetch(origin + "/");
  const scene = await fetch(origin + "/assets/seasonal/spring-day.svg");
  const health = await fetch(origin + "/api/health");

  assert.equal(html.headers.get("cache-control"), "no-cache");
  assert.ok(html.headers.get("etag"));
  const notModified = await fetch(origin + "/", {
    headers: { "If-None-Match": '"older-version", W/' + html.headers.get("etag") }
  });
  assert.equal(notModified.status, 304);
  const wildcard = await fetch(origin + "/", {
    headers: { "If-None-Match": "*" }
  });
  assert.equal(wildcard.status, 304);
  assert.equal(scene.headers.get("cache-control"), "public, max-age=86400");
  assert.equal(health.headers.get("cache-control"), "no-store");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok", service: "orbit-nas-portal" });
});

test("HEAD requests return headers without a response body", async () => {
  const response = await fetch(origin + "/", { method: "HEAD" });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "");
});

test("asset paths are allow-listed and server source is not exposed", async () => {
  assert.equal((await fetch(origin + "/styles.css")).status, 200);
  assert.equal((await fetch(origin + "/assets/seasonal/winter-night.svg")).status, 200);
  assert.equal((await fetch(origin + "/server.js")).status, 404);
  assert.equal((await fetch(origin + "/package.json")).status, 404);
  assert.equal((await fetch(origin + "/assets/..%2Fserver.js")).status, 404);
  assert.equal((await fetch(origin + "/assets/invalid.txt")).status, 404);
});

test("untrusted request headers cannot grant an admin session", async () => {
  const response = await fetch(origin + "/api/session", {
    headers: { "X-Portal-Role": "admin", "X-Portal-User": "Injected Admin" }
  });
  assert.deepEqual(await response.json(), { role: "user", name: "Test User" });
});

test("trusted proxy names are normalized and limited", async () => {
  const trusted = createServer({
    TRUST_PROXY_HEADERS: "true",
    PORTAL_DEFAULT_USER: "fallback"
  });
  const trustedOrigin = await listen(trusted);
  try {
    const response = await fetch(trustedOrigin + "/api/session", {
      headers: { "X-Portal-Role": "admin", "X-Portal-User": "  NAS Admin  " }
    });
    assert.deepEqual(await response.json(), { role: "admin", name: "NAS Admin" });
    assert.equal(normalizeName("  NAS\n Admin\u0000 "), "NAS Admin");
  } finally {
    await close(trusted);
  }
});

test("default display name is sanitized when configured by environment", async () => {
  const configured = createServer({
    TRUST_PROXY_HEADERS: "false",
    PORTAL_DEFAULT_USER: "  NAS\n Admin\u0000 "
  });
  const configuredOrigin = await listen(configured);
  try {
    const response = await fetch(configuredOrigin + "/api/session");
    assert.deepEqual(await response.json(), { role: "user", name: "NAS Admin" });
  } finally {
    await close(configured);
  }
});

test("non-read methods are rejected", async () => {
  const response = await fetch(origin + "/", { method: "POST" });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, HEAD");
});

test("service configuration is valid and contains unique service IDs", () => {
  const sandbox = { window: {} };
  const configSource = fs.readFileSync(path.join(__dirname, "..", "config.js"), "utf8");
  vm.runInNewContext(configSource, sandbox);

  const config = sandbox.window.ORBIT_CONFIG;
  assert.equal(config.seasonalBackgrounds.enabled, true);
  assert.ok(["north", "south"].includes(config.seasonalBackgrounds.hemisphere));
  assert.ok(config.services.length >= 10);

  const ids = config.services.map(service => service.id);
  assert.equal(new Set(ids).size, ids.length);

  for (const service of config.services) {
    assert.ok(service.name);
    assert.ok(["media", "downloads", "automation", "security", "infrastructure"].includes(service.category));
    assert.ok(Array.isArray(service.roles));
    assert.ok(service.roles.every(role => ["user", "admin"].includes(role)));
    assert.ok(["http:", "https:"].includes(new URL(service.url.replace("{NAS_HOST}", config.nasHost)).protocol));
  }
});

test("all sixteen local seasonal scenes exist and are valid SVG documents", () => {
  const seasons = ["spring", "summer", "autumn", "winter"];
  const periods = ["sunrise", "day", "sunset", "night"];
  for (const season of seasons) {
    for (const period of periods) {
      const file = path.join(__dirname, "..", "assets", "seasonal", season + "-" + period + ".svg");
      const content = fs.readFileSync(file, "utf8");
      assert.match(content, /^<svg\s/);
      assert.match(content, /<\/svg>$/);
    }
  }
});

test("admin navigation is marked for privileged sessions", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /data-view="admin" data-admin-only/);
  assert.match(html, /data-view="infrastructure" data-admin-only/);
});
