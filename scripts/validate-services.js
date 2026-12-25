"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const CATEGORIES = new Set([
  "media",
  "photos",
  "productivity",
  "home",
  "security",
  "infrastructure"
]);
const SERVICE_KEYS = new Set([
  "id", "name", "category", "icon", "accent", "url", "description"
]);
const REQUIRED_SERVICE_KEYS = new Set(SERVICE_KEYS);
const SENSITIVE_QUERY_KEYS = new Set([
  "token", "accesstoken", "refreshtoken", "apikey", "xapikey",
  "password", "passwd", "secret", "authorization", "auth",
  "clientsecret", "signature", "sig"
]);

function hasText(value, maxLength) {
  return typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maxLength &&
    !/[\u0000-\u001f\u007f]/.test(value);
}

function isValidNasHost(value) {
  if (
    typeof value !== "string" ||
    !value ||
    value !== value.trim() ||
    /[\s/@?#]/.test(value) ||
    value.includes("..") ||
    value.startsWith(".") ||
    value.endsWith(".")
  ) return false;

  try {
    const parsed = new URL("http://" + value);
    return Boolean(parsed.hostname) &&
      !parsed.port &&
      parsed.pathname === "/" &&
      !parsed.search &&
      !parsed.hash &&
      !parsed.username &&
      !parsed.password;
  } catch {
    return false;
  }
}

function validateCatalog(config) {
  const errors = [];
  const add = message => errors.push(message);

  if (!config || typeof config !== "object") {
    return ["ORBIT_CONFIG must be an object."];
  }

  if (config.serviceCatalogVersion !== 3) {
    add("serviceCatalogVersion must be 3.");
  }
  if (!isValidNasHost(config.nasHost)) {
    add("nasHost must be a hostname or IP only (no scheme, port, path or credentials).");
  }
  if (
    !config.seasonalBackgrounds ||
    typeof config.seasonalBackgrounds.enabled !== "boolean" ||
    !["north", "south"].includes(config.seasonalBackgrounds.hemisphere)
  ) {
    add("seasonalBackgrounds must define enabled (boolean) and hemisphere (north|south).");
  }
  if (!Array.isArray(config.services) || config.services.length === 0) {
    add("services must be a non-empty array.");
    return errors;
  }

  const ids = new Set();
  for (const [index, service] of config.services.entries()) {
    const prefix = "services[" + index + "]";
    if (!service || typeof service !== "object" || Array.isArray(service)) {
      add(prefix + " must be an object.");
      continue;
    }

    for (const key of Object.keys(service)) {
      if (!SERVICE_KEYS.has(key)) add(prefix + " contains unsupported field: " + key + ".");
    }
    for (const key of REQUIRED_SERVICE_KEYS) {
      if (!(key in service)) add(prefix + " is missing field: " + key + ".");
    }

    if (
      typeof service.id !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service.id) ||
      service.id.length > 40
    ) {
      add(prefix + ".id must be a stable lowercase slug (for example: my-service).");
    } else if (ids.has(service.id)) {
      add(prefix + ".id is duplicated: " + service.id + ".");
    } else {
      ids.add(service.id);
    }

    if (!hasText(service.name, 40)) {
      add(prefix + ".name must be plain text between 1 and 40 characters.");
    }
    if (!CATEGORIES.has(service.category)) {
      add(prefix + ".category must be one of: " + [...CATEGORIES].join(", ") + ".");
    }
    if (
      !hasText(service.icon, 8) ||
      Array.from(service.icon).length > 4 ||
      /[<>]/.test(service.icon)
    ) {
      add(prefix + ".icon must be a short text/emoji glyph (max 4 characters).");
    }
    if (typeof service.accent !== "string" || !/^#[0-9a-f]{6}$/i.test(service.accent)) {
      add(prefix + ".accent must be a six-digit hexadecimal colour such as #8b7bff.");
    }

    if (
      !service.description ||
      typeof service.description !== "object" ||
      !hasText(service.description.fr, 100) ||
      !hasText(service.description.en, 100)
    ) {
      add(prefix + ".description must contain concise fr and en strings (max 100 characters each).");
    }

    if (!hasText(service.url, 300)) {
      add(prefix + ".url must be an absolute HTTP(S) URL.");
      continue;
    }

    try {
      const resolved = service.url.replaceAll("{NAS_HOST}", config.nasHost || "");
      const parsed = new URL(resolved);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        add(prefix + ".url must use HTTP or HTTPS.");
      }
      if (parsed.hostname.toLowerCase() !== config.nasHost.toLowerCase()) {
        add(prefix + ".url host must match the configured nasHost; external destinations are not allowed.");
      }
      if (parsed.username || parsed.password) {
        add(prefix + ".url must not contain embedded credentials.");
      }
      const parameterNames = [
        ...parsed.searchParams.keys(),
        ...new URLSearchParams(parsed.hash.slice(1)).keys()
      ];
      for (const key of parameterNames) {
        if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase().replace(/[-_]/g, ""))) {
          add(prefix + ".url must not contain credentials or tokens in query parameters or fragments.");
          break;
        }
      }
    } catch {
      add(prefix + ".url is invalid after replacing {NAS_HOST}.");
    }
  }

  return errors;
}

function readCatalog() {
  const source = fs.readFileSync(path.join(__dirname, "..", "config.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, {
    filename: "config.js",
    timeout: 100
  });
  return sandbox.window.ORBIT_CONFIG;
}

if (require.main === module) {
  try {
    const config = readCatalog();
    const errors = validateCatalog(config);
    if (errors.length) {
      process.stderr.write("Service catalogue validation failed:\n");
      for (const error of errors) process.stderr.write("- " + error + "\n");
      process.exitCode = 1;
    } else {
      process.stdout.write("Service catalogue valid: " + config.services.length + " services.\n");
    }
  } catch (error) {
    process.stderr.write("Unable to read config.js: " + error.message + "\n");
    process.exitCode = 1;
  }
}

module.exports = { validateCatalog, readCatalog };
