"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
const publicFiles = [
  "index.html",
  "app.js",
  "config.js",
  "seasonal.js",
  "styles.css"
];

function copyFile(relativePath) {
  const source = path.join(root, relativePath);
  const target = path.join(output, relativePath);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
    throw new Error("Missing required public file: " + relativePath);
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}

function buildStaticSite() {
  fs.rmSync(output, { recursive: true, force: true });
  fs.mkdirSync(output, { recursive: true });

  for (const file of publicFiles) copyFile(file);

  const assets = path.join(root, "assets");
  if (!fs.existsSync(assets) || !fs.statSync(assets).isDirectory()) {
    throw new Error("The assets directory is missing.");
  }
  fs.cpSync(assets, path.join(output, "assets"), { recursive: true });

  const forbidden = ["server.js", "package.json", "render.yaml", ".env"];
  for (const file of forbidden) {
    if (fs.existsSync(path.join(output, file))) {
      throw new Error("A private/build-only file was copied into dist: " + file);
    }
  }

  process.stdout.write("Static site built in dist/ (" +
    (publicFiles.length + 1) + " entry points, assets copied).\n");
}

if (require.main === module) {
  try {
    buildStaticSite();
  } catch (error) {
    process.stderr.write("Static build failed: " + error.message + "\n");
    process.exitCode = 1;
  }
}

module.exports = { buildStaticSite };
