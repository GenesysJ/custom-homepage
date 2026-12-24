"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { before, after } = require("node:test");
const { createServer, getListenHost, normalizeName } = require("../server");
const { validateCatalog, readCatalog } = require("../scripts/validate-services");
const { seasonAt, periodAt, sceneUrl, sceneTint, sceneSource, chooseSceneVariant, SCENE_LIBRARY, SCENE_VARIANT_COUNT } = require("../seasonal");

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
  assert.match(csp, /img-src 'self' https:\/\/images\.unsplash\.com/);
  assert.doesNotMatch(csp, /img-src[^;]*\*/);
  assert.ok(csp.includes("connect-src 'self' https://images.unsplash.com"));
  assert.doesNotMatch(csp, /img-src[^;]*data:/);
  assert.match(await response.text(), /ORBIT/);
});

test("local landscape images are served by the homepage and cache without remote access", async () => {
  const image = await fetch(origin + "/assets/landscapes/alpine-lake-morning.jpg");
  assert.equal(image.status, 200);
  assert.match(image.headers.get("content-type"), /image\/jpeg/);
  assert.equal(image.headers.get("cache-control"), "public, max-age=86400");
  const content = Buffer.from(await image.arrayBuffer());
  assert.deepEqual(Array.from(content.subarray(0,3)), [255,216,255]);
  const dimensions = readJpegDimensions(content);
  assert.equal(dimensions.width, 3840);
  assert.ok(dimensions.height >= 2160);
});

test("static resources use revalidation while APIs are never cached", async () => {
  const html = await fetch(origin + "/");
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
  assert.equal(health.headers.get("cache-control"), "no-store");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok", service: "orbit-personal-cloud" });
});

test("HEAD requests return headers without a response body", async () => {
  const response = await fetch(origin + "/", { method: "HEAD" });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "");
});

test("asset paths are allow-listed and server source is not exposed", async () => {
  assert.equal((await fetch(origin + "/styles.css")).status, 200);
  assert.equal((await fetch(origin + "/assets/favicon.svg")).status, 200);
  assert.equal((await fetch(origin + "/assets/landscapes/alpine-lake-morning.jpg")).status, 200);
  assert.equal((await fetch(origin + "/assets/landscapes/countryside-farmhouse.png")).status, 404);
  assert.equal((await fetch(origin + "/assets/seasonal/spring-day.svg")).status, 404);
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

test("service catalogue contains real configurable applications and no demo entries", () => {
  const config = readCatalog();
  assert.deepEqual(validateCatalog(config), []);
  assert.equal(config.serviceCatalogVersion, 3);
  assert.equal(config.services.length, 13);
  assert.ok(config.services.every(service => typeof service.url === "string" && !("demo" in service)));
  assert.ok(config.services.every(service => !/qbittorrent|radarr|sonarr|prowlarr|jellyseerr|bazarr|torrent/i.test(service.id + " " + service.name)));
  assert.deepEqual(new Set(config.services.map(service => service.category)), new Set(["media","photos","productivity","home","security","infrastructure"]));
  assert.equal(new Set(config.services.map(service => service.id)).size, config.services.length);
});

test("service catalogue rejects duplicates and unsafe URLs", () => {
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

  const invalidId = clone();
  invalidId.services[0].id = "Invalid Slug!";
  assert.ok(validateCatalog(invalidId).some(error => error.includes("lowercase slug")));

  const apiKeyAlias = clone();
  apiKeyAlias.services[0].url = "https://example.com/?api-key=do-not-store";
  assert.ok(validateCatalog(apiKeyAlias).some(error => error.includes("tokens")));

  const missingUrl = clone();
  delete missingUrl.services[0].url;
  assert.ok(validateCatalog(missingUrl).some(error => error.includes("absolute HTTP(S) URL")));

  const invalidProtocol = clone();
  invalidProtocol.services[0].url = "file:///etc/passwd";
  assert.ok(validateCatalog(invalidProtocol).some(error => error.includes("HTTP or HTTPS")));

  const tokenFragment = clone();
  tokenFragment.services[0].url = "https://example.com/#access_token=do-not-store";
  assert.ok(validateCatalog(tokenFragment).some(error => error.includes("fragments")));


});

function readJpegDimensions(buffer) {
  assert.deepEqual(Array.from(buffer.subarray(0, 3)), [255, 216, 255], "asset must be a JPEG");
  const frameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) { offset++; continue; }
    while (buffer[offset] === 0xff) offset++;
    const marker = buffer[offset++];
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > buffer.length) break;
    const length = buffer.readUInt16BE(offset);
    if (frameMarkers.has(marker)) {
      if (length < 7 || offset + 7 > buffer.length) break;
      return { height: buffer.readUInt16BE(offset + 3), width: buffer.readUInt16BE(offset + 5) };
    }
    if (marker === 0xda || length < 2) break;
    offset += length;
  }
  throw new Error("JPEG dimensions could not be decoded");
}

test("landscape library contains 20 full-resolution 4K local photographs", () => {
  assert.equal(SCENE_VARIANT_COUNT, 28);
  assert.equal(SCENE_LIBRARY.length, 28);
  const bundledScenes = SCENE_LIBRARY.filter(scene => scene.file);
  const remoteScenes = SCENE_LIBRARY.filter(scene => scene.image);
  assert.equal(bundledScenes.length, 20);
  assert.equal(remoteScenes.length, 8);
  for (const scene of remoteScenes) {
    assert.match(scene.image, /^https:\/\/images\.unsplash\.com\/photo-/);
    assert.match(scene.image, /w=3840/);
    assert.equal(scene.provider, "Unsplash");
    assert.match(scene.source, /^https:\/\/unsplash\.com\/photos\//);
  }
  const ids = new Set(), files = new Set();
  const directory = path.join(__dirname, "..", "assets", "landscapes");
  const onDisk = fs.readdirSync(directory).sort();
  assert.equal(onDisk.length, 20, "only the 20 selected 4K photos should be vendored");
  assert.ok(onDisk.every(file => file.endsWith(".jpg")), "all landscape assets must be JPEG");
  let total = 0;
  for (const scene of bundledScenes) {
    assert.match(scene.id, /^[a-z0-9-]+$/);
    assert.ok(scene.title.length > 3);
    assert.match(scene.file, /^[a-z0-9-]+\.jpg$/);
    assert.ok(scene.author.length > 1, "photographer credit is required");
    assert.match(scene.source, /^https:\/\/www\.pexels\.com\/photo\//);
    assert.ok(!ids.has(scene.id), "image identifiers must be unique");
    assert.ok(!files.has(scene.file), "local filenames must be unique");
    const file = path.join(directory, scene.file);
    assert.ok(fs.existsSync(file), "image file must be committed to the repository");
    const content = fs.readFileSync(file);
    const dimensions = readJpegDimensions(content);
    assert.equal(dimensions.width, 3840, "each image must be rendered at 3840 px wide, not upscaled");
    assert.ok(dimensions.height >= 2160, "each image must retain at least UHD vertical resolution");
    assert.ok(content.length > 50_000 && content.length < 24 * 1024 * 1024, "JPEG quality and file size must stay suitable for 4K display");
    total += content.length;
    ids.add(scene.id); files.add(scene.file);
  }
  assert.equal(ids.size, 20);
  assert.equal(files.size, 20);
  assert.ok(total < 200 * 1024 * 1024, "total vendored photo library must remain below 200 MiB");
});

test("scene catalogue returns local and remote images and applies seasonal tints", () => {
  assert.equal(sceneUrl("spring", "day", 0), "/assets/landscapes/alpine-lake-morning.jpg");
  assert.equal(sceneUrl("winter", "night", 19), "/assets/landscapes/sunlit-meadow.jpg");
  assert.equal(sceneSource(0).id, "alpine-lake-morning");
  assert.match(sceneUrl("spring", "day", 20), /^https:\/\/images\.unsplash\.com\/photo-/);
  assert.equal(sceneSource(20).provider, "Unsplash");
  assert.throws(() => sceneUrl("../spring", "day", 0), /Unknown season/);
  assert.throws(() => sceneUrl("spring", "day", 28), /variant/);
  assert.equal(sceneTint("spring", "day"), "rgba(141,220,186,.07)");
  assert.notEqual(sceneTint("winter", "night"), sceneTint("summer", "day"));
  assert.throws(() => sceneTint("invalid", "day"), /Unknown season/);
  assert.equal(chooseSceneVariant(() => 0.51), 10);
  assert.equal(chooseSceneVariant(() => 0.51, 10), 11);
  assert.throws(() => chooseSceneVariant(() => 1), /\[0, 1\)/);
});

test("frontend uses only the approved external image CDN", () => {
  for (const filename of ["app.js", "seasonal.js", "index.html", "styles.css", "server.js"]) {
    const content = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
    assert.doesNotMatch(content, /https?:\/\/(?:freesvg|openclipart)\.org/i);
    assert.doesNotMatch(content, /https?:\/\/images\.pexels\.com\/photos\//i);
  }
  const seasonal = fs.readFileSync(path.join(__dirname, "..", "seasonal.js"), "utf8");
  assert.ok(seasonal.includes("https://images.unsplash.com/photo-"));
  assert.ok(seasonal.includes('"provider": "Unsplash"'));
  const localServer = fs.readFileSync(path.join(__dirname, "..", "server.js"), "utf8");
  assert.ok(localServer.includes("img-src 'self' https://images.unsplash.com"));
});

test("static build publishes only frontend files and landscape assets", () => {
  const dist = path.join(__dirname, "..", "dist");
  for (const file of ["index.html","app.js","config.js","seasonal.js","styles.css","assets/favicon.svg"]) {
    assert.ok(fs.existsSync(path.join(dist, file)), file + " must be present in dist");
  }
  for (const file of ["server.js","package.json","render.yaml",".env"]) {
    assert.equal(fs.existsSync(path.join(dist, file)), false, file + " must not be public");
  }
  const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  assert.ok(html.includes('src="/config.js"'));
});

test("Docker Compose attaches ORBIT only to an internal no-egress network", () => {
  const compose = fs.readFileSync(path.join(__dirname, "..", "docker-compose.yml"), "utf8");
  assert.match(compose, /networks:\s*-\s*orbit-offline/);
  assert.match(compose, /orbit-offline:\s*\n\s+driver:\s+bridge\s*\n\s+driver_opts:\s*\n\s+com\.docker\.network\.bridge\.enable_ip_masquerade:\s+"false"/);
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

test("dashboard is a direct-link catalogue without role-based access claims", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.doesNotMatch(html, /data-admin-only/);
  assert.doesNotMatch(html, /data-view="admin"/);
  assert.match(html, /data-view="infrastructure"/);
});
