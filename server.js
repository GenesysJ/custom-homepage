"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const PUBLIC_FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/styles.css", "styles.css"],
  ["/app.js", "app.js"],
  ["/config.js", "config.js"],
  ["/assets/favicon.svg", "assets/favicon.svg"]
]);
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png"
};

function getListenHost(env = process.env) {
  const configured = typeof env.HOST === "string" ? env.HOST.trim() : "";
  // Safe for a direct Node.js launch; Docker explicitly overrides HOST internally.
  return configured || "127.0.0.1";
}

function getListenHost(env = process.env) {
  const configured = typeof env.HOST === "string" ? env.HOST.trim() : "";
  // Safe for a direct Node.js launch; Docker explicitly overrides HOST internally.
  return configured || "127.0.0.1";
}

function normalizeName(value, fallback = "Utilisateur") {
  const clean = String(value || "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 40);
  return clean || fallback;
}

function applySecurityHeaders(response) {
  const headers = {
    "Content-Security-Policy": [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self'",
      "img-src 'self'",
      "connect-src 'self'",
      "font-src 'self'",
      "media-src 'none'",
      "object-src 'none'",
      "frame-src 'none'",
      "child-src 'none'",
      "worker-src 'none'",
      "manifest-src 'self'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join("; "),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "X-DNS-Prefetch-Control": "off",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Permitted-Cross-Domain-Policies": "none"
  };

  for (const [name, value] of Object.entries(headers)) {
    response.setHeader(name, value);
  }
}

function createServer(env = process.env) {
  const trustProxyHeaders = env.TRUST_PROXY_HEADERS === "true";
  const defaultName = normalizeName(env.PORTAL_DEFAULT_USER, "Utilisateur");

  const server = http.createServer((request, response) => {
    applySecurityHeaders(response);

    let url;
    try {
      url = new URL(request.url, "http://localhost");
    } catch {
      response.writeHead(400, { "Cache-Control": "no-store" }).end("Bad request");
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, {
        Allow: "GET, HEAD",
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8"
      }).end("Method not allowed");
      return;
    }

    if (url.pathname === "/api/health") {
      response.writeHead(200, {
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8"
      });
      response.end(JSON.stringify({ status: "ok", service: "orbit-nas-portal" }));
      return;
    }

    if (url.pathname === "/api/session") {
      const requestedRole = trustProxyHeaders ? request.headers["x-portal-role"] : "user";
      const role = requestedRole === "admin" ? "admin" : "user";
      const requestedName = trustProxyHeaders && typeof request.headers["x-portal-user"] === "string"
        ? request.headers["x-portal-user"]
        : defaultName;

      response.writeHead(200, {
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8"
      });
      response.end(JSON.stringify({
        role,
        name: normalizeName(requestedName, defaultName)
      }));
      return;
    }

    let relativePath = PUBLIC_FILES.get(url.pathname);
    const isAsset = !relativePath && url.pathname.startsWith("/assets/");

    if (isAsset) {
      const assetPath = url.pathname.slice("/assets/".length);
      // Only serve simple local asset paths; encoded separators and traversal are rejected.
      if (
        /^[a-z0-9][a-z0-9/_-]*\.(?:svg|webp|png)$/i.test(assetPath) &&
        !assetPath.split("/").includes("..")
      ) {
        relativePath = path.join("assets", assetPath);
      }
    }

    if (!relativePath) {
      response.writeHead(404, {
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8"
      }).end("Not found");
      return;
    }

    const absolutePath = path.resolve(ROOT, relativePath);
    if (!absolutePath.startsWith(ROOT + path.sep)) {
      response.writeHead(404, { "Cache-Control": "no-store" }).end("Not found");
      return;
    }

    fs.readFile(absolutePath, (error, content) => {
      if (error) {
        response.writeHead(404, {
          "Cache-Control": "no-store",
          "Content-Type": "text/plain; charset=utf-8"
        }).end("Not found");
        return;
      }

      const etag = '"' + crypto.createHash("sha256").update(content).digest("base64url") + '"' ;
      const cacheControl = isAsset ? "public, max-age=86400" : "no-cache";

      const ifNoneMatch = request.headers["if-none-match"];
      const etagMatches = typeof ifNoneMatch === "string" && (
        ifNoneMatch.trim() === "*" ||
        ifNoneMatch.split(",").some(candidate => {
          const tag = candidate.trim();
          return tag === etag || tag === "W/" + etag;
        })
      );

      if (etagMatches) {
        response.writeHead(304, { "Cache-Control": cacheControl, ETag: etag });
        response.end();
        return;
      }

      response.writeHead(200, {
        "Cache-Control": cacheControl,
        "Content-Type": MIME_TYPES[path.extname(absolutePath)] || "application/octet-stream",
        ETag: etag
      });

      if (request.method === "HEAD") response.end();
      else response.end(content);
    });
  });

  // Bound slow clients and keep-alive sockets on a small, LAN-facing service.
  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;
  server.keepAliveTimeout = 5_000;
  server.maxHeadersCount = 32;
  server.maxRequestsPerSocket = 100;
  server.maxConnections = 64;

  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  const host = getListenHost(process.env);
  const server = createServer();

  server.listen(port, host, () => {
    process.stdout.write("ORBIT listening on " + host + ":" + port + "\n");
  });

  const stop = () => server.close(() => process.exit(0));
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}

module.exports = { createServer, getListenHost, normalizeName };
