"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { before, after } = require("node:test");
const { createServer, getListenHost, getAssetPath } = require("../server");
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
  server = createServer();
  origin = await listen(server);
});

after(async () => close(server));

test("HTTP server bounds slow clients and persistent connections", () => {
  assert.equal(server.headersTimeout, 10_000);
  assert.equal(server.requestTimeout, 15_000);
  assert.equal(server.keepAliveTimeout, 5_000);
  assert.equal(server.maxHeadersCount, 32);
  assert.equal(server.maxRequestsPerSocket, 100);
  assert.equal(server.maxConnections, 16);
});

test("Docker image paths map local JPG/PNG names to WebP without changing Node development", () => {
  assert.equal(
    getAssetPath("landscapes/Colorful-Mountains-Landscape-Minimalist.jpg", false),
    path.join("assets", "landscapes", "Colorful-Mountains-Landscape-Minimalist.jpg")
  );
  assert.equal(
    getAssetPath("landscapes/Blue-purple-minimalist.png", true),
    path.join("assets", "landscapes", "Blue-purple-minimalist.webp")
  );
  assert.equal(getAssetPath("../secret.jpg", true), null);
  assert.equal(getAssetPath("landscapes/%2e%2e/secret.jpg", true), null);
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
  assert.ok(compose.includes("cpus: 0.05"));
  assert.ok(compose.includes("cpu_shares: 16"));
  assert.ok(compose.includes("mem_limit: 32m"));
  assert.ok(compose.includes("memswap_limit: 32m"));
  assert.ok(compose.includes("pids_limit: 8"));
  assert.ok(compose.includes('com.docker.network.bridge.enable_ip_masquerade: "false"'));
  assert.ok(compose.includes("internal: true"));
  assert.ok(compose.includes("dns: [192.0.2.1]"));
  assert.ok(compose.includes("oom_score_adj: 500"));
  assert.ok(dockerfile.includes("RUN apk add --no-cache nginx"));
  assert.ok(dockerfile.includes("FROM alpine:3.23@"));
  assert.ok(dockerfile.includes("CMD [\"nginx\",\"-e\",\"stderr\",\"-g\",\"daemon off;\"]"));
  assert.ok(dockerfile.includes("--interval=10m"));
  assert.ok(compose.includes("tmpfs:"));
  assert.ok(compose.includes("size=1m,mode=1777"));
  assert.ok(compose.includes("noexec,nosuid"));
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
  assert.match(csp, /img-src 'self'(?:;|$)/);
  assert.ok(csp.includes("connect-src 'self'"));
  assert.ok(csp.includes("style-src 'self'"));
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);
  assert.doesNotMatch(csp, /https?:\/\//);
  assert.doesNotMatch(csp, /img-src[^;]*\*/);
  assert.doesNotMatch(csp, /img-src[^;]*data:/);
  const pageHtml = await response.text();
  assert.match(pageHtml, /ORBIT/);
  assert.ok(pageHtml.includes('href="/assets/favicon.svg"'));
  assert.ok(!/unsplash|fonts\.googleapis|cdnjs|jsdelivr/i.test(pageHtml));
  const frontend = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  assert.doesNotMatch(frontend, /\.style(?:\.setProperty|\.cssText)/);
});

test("local JPEG and PNG landscape assets are served with the right types and caching", async () => {
  const jpg = await fetch(origin + "/assets/landscapes/Colorful-Mountains-Landscape-Minimalist.jpg");
  assert.equal(jpg.status, 200);
  assert.match(jpg.headers.get("content-type"), /image\/jpeg/);
  assert.equal(jpg.headers.get("cache-control"), "public, max-age=86400");
  const jpgBytes = Buffer.from(await jpg.arrayBuffer());
  assert.deepEqual(Array.from(jpgBytes.subarray(0, 3)), [255, 216, 255]);

  const png = await fetch(origin + "/assets/landscapes/Blue-purple-minimalist.png");
  assert.equal(png.status, 200);
  assert.match(png.headers.get("content-type"), /image\/png/);
  assert.equal(png.headers.get("cache-control"), "public, max-age=86400");
  const pngBytes = Buffer.from(await png.arrayBuffer());
  assert.deepEqual(Array.from(pngBytes.subarray(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);
});

test("static resources use revalidation while APIs are never cached", async () => {
  const html = await fetch(origin + "/");
  const health = await fetch(origin + "/api/health");

  assert.equal(html.headers.get("cache-control"), "no-cache");
  assert.ok(html.headers.get("etag"));
  const notModified = await fetch(origin + "/", {
    headers: { "If-None-Match": '"older-version", '+ html.headers.get("etag") }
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

test("asset paths allow the committed gallery and keep server source private", async () => {
  assert.equal((await fetch(origin + "/styles.css")).status, 200);
  assert.equal((await fetch(origin + "/assets/favicon.svg")).status, 200);
  assert.equal((await fetch(origin + "/assets/landscapes/Colorful-Mountains-Landscape-Minimalist.jpg")).status, 200);
  assert.equal((await fetch(origin + "/assets/landscapes/Blue-purple-minimalist.png")).status, 200);
  assert.equal((await fetch(origin + "/assets/landscapes/alpine-lake-morning.jpg")).status, 404);
  assert.equal((await fetch(origin + "/assets/landscapes/countryside-farmhouse.png")).status, 404);
  assert.equal((await fetch(origin + "/assets/seasonal/spring-day.svg")).status, 404);
  assert.equal((await fetch(origin + "/server.js")).status, 404);
  assert.equal((await fetch(origin + "/package.json")).status, 404);
  assert.equal((await fetch(origin + "/assets/..%2Fserver.js")).status, 404);
  assert.equal((await fetch(origin + "/assets/invalid.txt")).status, 404);
});

test("unused session route is not exposed", async () => {
  const response = await fetch(origin + "/api/session");
  assert.equal(response.status, 404);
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
  tokenFragment.services[0].url = "https://" + original.nasHost + "/#access_token=do-not-store";
  assert.ok(validateCatalog(tokenFragment).some(error => error.includes("fragments")));

  const externalHost = clone();
  externalHost.services[0].url = "https://example.com:8443/";
  assert.ok(validateCatalog(externalHost).some(error => error.includes("host must match")));


});

test("landscape library contains only 24 local JPG/PNG assets and no remote scenes", () => {
  assert.equal(SCENE_VARIANT_COUNT, 24);
  assert.equal(SCENE_LIBRARY.length, 24);
  const ids = new Set(), files = new Set();
  const directory = path.join(__dirname, "..", "assets", "landscapes");
  const onDisk = fs.readdirSync(directory).sort();
  assert.equal(onDisk.length, 24, "all 24 local source images should be tracked");
  assert.deepEqual(onDisk, SCENE_LIBRARY.map(scene => scene.file).sort(), "every local image must be wired into the gallery");
  let total = 0;
  for (const scene of SCENE_LIBRARY) {
    assert.match(scene.id, /^[a-z0-9-]+$/);
    assert.ok(scene.title.length > 3);
    assert.ok(scene.file.endsWith(".jpg") || scene.file.endsWith(".png"));
    assert.equal(scene.provider, "Local");
    assert.ok(!scene.source && !scene.image, "scenes must not depend on remote image URLs");
    assert.ok(!ids.has(scene.id), "image identifiers must be unique");
    assert.ok(!files.has(scene.file), "local filenames must be unique");
    const content = fs.readFileSync(path.join(directory, scene.file));
    if (scene.file.toLowerCase().endsWith(".jpg")) {
      assert.deepEqual(Array.from(content.subarray(0, 3)), [255, 216, 255], "JPEG signature is valid");
    } else {
      assert.deepEqual(Array.from(content.subarray(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10], "PNG signature is valid");
    }
    assert.ok(content.length > 50_000 && content.length < 24 * 1024 * 1024, "image size should remain suitable for the gallery");
    total += content.length;
    ids.add(scene.id); files.add(scene.file);
  }
  assert.equal(ids.size, 24);
  assert.equal(files.size, 24);
  assert.ok(total < 100 * 1024 * 1024, "local source gallery should remain below 100 MiB");
});

test("scene catalogue is local-only and applies seasonal tints", () => {
  assert.equal(sceneUrl("spring", "day", 0), "/assets/landscapes/Colorful-Mountains-Landscape-Minimalist.jpg");
  assert.equal(sceneUrl("winter", "night", 23), "/assets/landscapes/yellow-minimalist-mountains-night.jpg");
  assert.equal(sceneSource(0).id, "colorful-mountains-landscape");
  assert.equal(sceneSource(23).provider, "Local");
  assert.throws(() => sceneUrl("spring", "day", 24), /variant/);
  assert.throws(() => sceneUrl("../spring", "day", 0), /Unknown season/);
  assert.equal(sceneTint("spring", "day"), "rgba(141,220,186,.07)");
  assert.notEqual(sceneTint("winter", "night"), sceneTint("summer", "day"));
  assert.throws(() => sceneTint("invalid", "day"), /Unknown season/);
  assert.equal(chooseSceneVariant(() => 0.51), 12);
  assert.equal(chooseSceneVariant(() => 0.51, 12), 13);
  assert.throws(() => chooseSceneVariant(() => 1));
});

test("homepage frontend has no external image, font or network-fetch dependency", () => {
  for (const filename of ["app.js", "seasonal.js", "index.html", "styles.css"]) {
    const content = fs.readFileSync(path.join(__dirname, "..", filename), "utf8");
    assert.ok(!content.includes("http://") && !content.includes("https://"), filename + " must remain offline");
  }
  const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  for (const api of ["fetch(", "XMLHttpRequest", "WebSocket", "EventSource"]) {
    assert.ok(!app.includes(api), "app.js must not open a network request through " + api);
  }
  const seasonal = fs.readFileSync(path.join(__dirname, "..", "seasonal.js"), "utf8");
  assert.ok(!seasonal.includes("http://") && !seasonal.includes("https://"));
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.ok(!html.includes("preconnect") && !html.includes("dns-prefetch"));
  const localServer = fs.readFileSync(path.join(__dirname, "..", "server.js"), "utf8");
  assert.ok(localServer.includes("img-src 'self'"));
  assert.ok(localServer.includes("connect-src 'self'"));
  assert.ok(!localServer.includes("images.unsplash.com"));
  const nginxConfig = fs.readFileSync(path.join(__dirname, "..", "nginx.conf"), "utf8");
  const nginxHeaders = fs.readFileSync(path.join(__dirname, "..", "nginx-security-headers.conf"), "utf8");
  assert.ok(nginxConfig.includes("worker_processes 1;"));
  assert.ok(nginxConfig.includes("location ~* ^/assets/landscapes/"));
  assert.ok(nginxConfig.includes("rewrite ^/assets/landscapes/"));
  assert.ok(nginxConfig.includes("location /assets/ {"));
  assert.ok(!nginxConfig.includes("location ^~ /assets/"));
  assert.ok(nginxConfig.includes("worker_connections 16;"));
  assert.ok(nginxConfig.includes("access_log off;"));
  assert.ok(nginxConfig.includes("keepalive_timeout 2s;"));
  for (const path of ["client_body", "fastcgi", "proxy", "scgi", "uwsgi"]) {
    assert.ok(nginxConfig.includes("/tmp/" + path), "Nginx temp data must stay on the writable tmpfs");
  }
  assert.ok(nginxHeaders.includes("img-src 'self'; connect-src 'self'"));
});

test("Docker Compose blocks outbound NAT and external DNS", () => {
  const compose = fs.readFileSync(path.join(__dirname, "..", "docker-compose.yml"), "utf8");
  assert.ok(compose.includes("orbit-offline:"));
  assert.ok(compose.includes('com.docker.network.bridge.enable_ip_masquerade: "false"'));
  assert.ok(compose.includes("dns: [192.0.2.1]"));
  assert.ok(compose.includes('"127.0.0.1:8088:10000"'));
  assert.ok(compose.includes('com.docker.network.bridge.enable_ip_masquerade: "false"'));
  assert.ok(compose.includes('com.docker.network.bridge.enable_icc: "false"'));
  assert.ok(compose.includes("internal: true"));
  assert.ok(!compose.includes("NET_ADMIN"));
  assert.ok(!compose.includes("SETUID"));
  assert.ok(!compose.includes("SETGID"));
  const dockerfile = fs.readFileSync(path.join(__dirname, "..", "Dockerfile"), "utf8");
  assert.ok(!dockerfile.includes("iproute2"));
  assert.ok(!dockerfile.includes("su-exec"));
  assert.ok(!dockerfile.includes("orbit-entrypoint"));
  assert.ok(dockerfile.includes("USER 10001:10001"));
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
