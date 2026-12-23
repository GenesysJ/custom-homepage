"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { before, after } = require("node:test");
const { createServer, getListenHost, normalizeName } = require("../server");
const { validateCatalog, readCatalog } = require("../scripts/validate-services");
const { seasonAt, periodAt, scenePath, chooseSceneVariant, SCENE_VARIANT_COUNT } = require("../seasonal");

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
  assert.equal(server.requestTimeout, 15_000);
  assert.equal(server.keepAliveTimeout, 5_000);
  assert.equal(server.maxHeadersCount, 32);
  assert.equal(server.maxRequestsPerSocket, 100);
  assert.equal(server.maxConnections, 64);
});

test("direct Node launch binds to loopback unless explicitly overridden", () => {
  assert.equal(getListenHost({}), "127.0.0.1");
  assert.equal(getListenHost({ HOST: "" }), "127.0.0.1");
  assert.equal(getListenHost({ HOST: "0.0.0.0" }), "0.0.0.0");
});

test("front-end avoids blur and backdrop-filter surfaces", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  assert.ok(!css.includes("blur("));
  assert.ok(!css.includes("backdrop-filter:"));
});

test("Docker deployment defines conservative resource ceilings", () => {
  const compose = fs.readFileSync(path.join(__dirname, "..", "docker-compose.yml"), "utf8");
  const dockerfile = fs.readFileSync(path.join(__dirname, "..", "Dockerfile"), "utf8");
  assert.ok(compose.includes("cpus: 0.25"));
  assert.ok(compose.includes("cpu_shares: 64"));
  assert.ok(compose.includes("mem_limit: 64m"));
  assert.ok(compose.includes("pids_limit: 32"));
  assert.ok(compose.includes("oom_score_adj: 500"));
  assert.ok(dockerfile.includes("NODE_OPTIONS=--max-old-space-size=32"));
  assert.ok(dockerfile.includes("--interval=5m"));
  assert.ok(!compose.includes("tmpfs:"));
  assert.ok(!dockerfile.includes("COPY --chown=node:node . ."));
});

test("homepage is served with defensive response headers", async () => {
  const response = await fetch(origin + "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("cross-origin-resource-policy"), "same-origin");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  assert.equal(response.headers.get("x-dns-prefetch-control"), "off");
  const csp = response.headers.get("content-security-policy");
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /frame-src 'none'/);
  assert.match(csp, /worker-src 'none'/);
  assert.match(csp, /img-src 'self'/);
  assert.doesNotMatch(csp, /img-src 'self' data:/);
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
  assert.equal((await fetch(origin + "/assets/seasonal/spring-day-2.svg")).status, 200);
  assert.equal((await fetch(origin + "/assets/seasonal/winter-night-3.svg")).status, 200);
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

test("service catalogue follows the documented schema", () => {
  const config = readCatalog();
  assert.deepEqual(validateCatalog(config), []);
  assert.equal(config.serviceCatalogVersion, 1);
  assert.ok(config.services.length >= 10);
  assert.equal(new Set(config.services.map(service => service.id)).size, config.services.length);
});

test("service catalogue rejects duplicates, unsafe URLs and invalid roles", () => {
  const original = readCatalog();
  const clone = () => JSON.parse(JSON.stringify(original));

  const duplicate = clone();
  duplicate.services[1].id = duplicate.services[0].id;
  assert.ok(validateCatalog(duplicate).some(error => error.includes("duplicated")));

  const credentials = clone();
  credentials.services[0].url = "https://user:password@example.com";
  assert.ok(validateCatalog(credentials).some(error => error.includes("embedded credentials")));

  const tokenUrl = clone();
  tokenUrl.services[0].url = "https://example.com/?api_key=do-not-store";
  assert.ok(validateCatalog(tokenUrl).some(error => error.includes("tokens")));

  const invalidRole = clone();
  invalidRole.services[0].roles = ["everyone"];
  assert.ok(validateCatalog(invalidRole).some(error => error.includes("roles")));

  const invalidId = clone();
  invalidId.services[0].id = "Jelly fin";
  assert.ok(validateCatalog(invalidId).some(error => error.includes("lowercase slug")));

  const apiKeyAlias = clone();
  apiKeyAlias.services[0].url = "https://example.com/?api-key=do-not-store";
  assert.ok(validateCatalog(apiKeyAlias).some(error => error.includes("tokens")));
});

test("all 128 local seasonal scenes exist and are accessible SVG documents", () => {
  const seasons = ["spring", "summer", "autumn", "winter"];
  const periods = ["sunrise", "day", "sunset", "night"];
  assert.equal(SCENE_VARIANT_COUNT, 8);
  const titles = new Set();
  const forbidden = /\b(?:animal|animals|bird|birds|deer|fox|owl|rabbit|duck|horse|horses|sheep|bear|heron|reindeer|canard|renard|cerf|hibou|lapin|mouton|ours|cheval)\b/i;
  let count = 0;
  for (const season of seasons) {
    for (const period of periods) {
      for (let variant = 0; variant < SCENE_VARIANT_COUNT; variant += 1) {
        const file = path.join(__dirname, "..", scenePath(season, period, variant));
        const content = fs.readFileSync(file, "utf8");
        assert.match(content, /^<svg\s/);
        assert.match(content, /role="img" aria-labelledby="scene-title scene-desc"/);
        assert.match(content, /<title id="scene-title">[^<]+<\/title>/);
        assert.match(content, /<desc id="scene-desc">[^<]+<\/desc>/);
        assert.match(content, /<\/svg>$/);
        assert.doesNotMatch(content, forbidden);
        assert.doesNotMatch(content, /<script|<filter|<animate|\shref=/i);
        const shapes = (content.match(/<(?:path|circle|rect|ellipse|polygon)\b/g) || []).length;
        assert.ok(shapes < 70, "scene should stay visually restrained");
        const title = content.match(/<title id="scene-title">([^<]+)<\/title>/)[1];
        assert.ok(!titles.has(title), "each scene should have a unique title");
        titles.add(title);
        count += 1;
      }
    }
  }
  assert.equal(count, 128);
  assert.equal(titles.size, 128);
});

test("scene catalogue builds safe paths and selects a different random variant", () => {
  assert.equal(scenePath("spring", "day", 0), "assets/seasonal/spring-day.svg");
  assert.equal(scenePath("winter", "night", 7), "assets/seasonal/winter-night-7.svg");
  assert.throws(() => scenePath("../spring", "day", 0), /Unknown season/);
  assert.throws(() => scenePath("spring", "day", 8), /variant/);
  assert.equal(chooseSceneVariant(() => 0.51), 4);
  assert.equal(chooseSceneVariant(() => 0.51, 4), 5);
  assert.throws(() => chooseSceneVariant(() => 1), /\[0, 1\)/);
});

test("season selection follows northern hemisphere calendar cutoffs", () => {
  const localDate = value => new Date(value + "T12:00:00");
  assert.equal(seasonAt(localDate("2026-03-19")), "winter");
  assert.equal(seasonAt(localDate("2026-03-20")), "spring");
  assert.equal(seasonAt(localDate("2026-06-20")), "spring");
  assert.equal(seasonAt(localDate("2026-06-21")), "summer");
  assert.equal(seasonAt(localDate("2026-09-22")), "summer");
  assert.equal(seasonAt(localDate("2026-09-23")), "autumn");
  assert.equal(seasonAt(localDate("2026-12-20")), "autumn");
  assert.equal(seasonAt(localDate("2026-12-21")), "winter");
});

test("season selection reverses for the southern hemisphere", () => {
  const localDate = value => new Date(value + "T12:00:00");
  assert.equal(seasonAt(localDate("2026-03-20"), "south"), "autumn");
  assert.equal(seasonAt(localDate("2026-06-21"), "south"), "winter");
  assert.equal(seasonAt(localDate("2026-09-23"), "south"), "spring");
  assert.equal(seasonAt(localDate("2026-12-21"), "south"), "summer");
});

test("daily illustration follows local browser time", () => {
  const localTime = value => new Date("2026-12-23T" + value + ":00");
  assert.equal(periodAt(localTime("04:59")), "night");
  assert.equal(periodAt(localTime("05:00")), "sunrise");
  assert.equal(periodAt(localTime("09:59")), "sunrise");
  assert.equal(periodAt(localTime("10:00")), "day");
  assert.equal(periodAt(localTime("16:59")), "day");
  assert.equal(periodAt(localTime("17:00")), "sunset");
  assert.equal(periodAt(localTime("20:59")), "sunset");
  assert.equal(periodAt(localTime("21:00")), "night");
  assert.throws(() => seasonAt(new Date("invalid")), /valid Date/);
  assert.throws(() => periodAt(null), /valid Date/);
});

test("seasonal selector is loaded locally before the homepage application", async () => {
  const html = await fetch(origin + "/");
  const source = await fetch(origin + "/seasonal.js");
  assert.equal(source.status, 200);
  assert.match(source.headers.get("content-type"), /javascript/);
  const sourceText = await source.text();
  assert.match(sourceText, /function seasonAt/);
  const htmlText = await html.text();
  assert.match(htmlText, /<script defer src="\/seasonal\.js"><\/script>/);
  assert.ok(htmlText.indexOf('src="/seasonal.js"') < htmlText.indexOf('src="/app.js"'));
});

test("admin navigation is marked for privileged sessions", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /data-view="admin" data-admin-only/);
  assert.match(html, /data-view="infrastructure" data-admin-only/);
});
