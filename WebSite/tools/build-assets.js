const fs = require("fs");
const writeOutput = require("./write-output");
const path = require("path");
const csso = require("csso");
const esbuild = require("esbuild");

// Root paths (relative to this script location)
const ROOT = path.resolve(__dirname, ".."); // WebSite
const ASSETS_DIR = path.join(ROOT, "assets");
const DIST_DIR = path.join(ASSETS_DIR, "dist");

function log(...args) {
  console.log("[build-assets]", ...args);
}

/**
 * Configuration: order of CSS and JS files to concatenate.
 * If you add new files that must be included on most pages, add them here.
 */
const cssFiles = [
  "css/base.css",
  "css/layout.css",
  "css/top.css",
  "css/portfolio.css",
  "css/preview.css",
  "css/blog.css",
  "css/contact.css",
  "css/post-interactions.css",
].map((p) => path.join(ASSETS_DIR, p));

// layout.js, particles.js and x-feed.js have separate page-level entry points.
const jsFiles = [
  "ui", "top", "recommend", "preview", "post-interactions", "blog",
  "portfolio", "contact", "toc", "mermaid-interactions",
].map((name) => path.join(ASSETS_DIR, "js", name + ".js"));

// Output file names
const outCss = path.join(DIST_DIR, "styles.min.css");
const outJs = path.join(DIST_DIR, "scripts.min.js");

function ensureDist() {
  if (!fs.existsSync(DIST_DIR)) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
    log("Created dist directory:", DIST_DIR);
  }
}

function readAndConcatFiles(fileList) {
  let buf = "";
  for (const f of fileList) {
    const content = fs.readFileSync(f, "utf8");
    // Add a comment between files for easier debugging
    buf +=
      `\n/* ---- ${path.basename(f)} ---- */\n` +
      content +
      "\n";
  }
  return buf;
}

function buildCss() {
  log("Building CSS...");
  const concatenated = readAndConcatFiles(cssFiles);
  const minified = csso.minify(concatenated, {
    restructure: false,
  }).css;
  writeOutput(outCss, minified);
  log("Wrote:", path.relative(ROOT, outCss));
}

function buildJs() {
  log("Building JS...");
  const concatenated = readAndConcatFiles(jsFiles);
  // Wrap in IIFE to avoid accidental top-level leaking and to better minify
  const wrapped = `(function(){\n'use strict';\n${concatenated}\n})();\n`;
  // Use esbuild transform to minify
  const result = esbuild.transformSync(wrapped, {
    minify: true,
    target: ["es2017"],
    loader: "js",
  });
  writeOutput(outJs, result.code);
  log("Wrote:", path.relative(ROOT, outJs));
}

// Preserve the public URL override and support older pages with separate asset tags.
// Only write pages that need a change. Redirect and AMP documents manage their own head.
function updateHtmlReferences() {
  const { JSDOM } = require("jsdom");
  const pkg = require("../package.json");
  const base = (process.env.BASE_URL || pkg.config?.baseUrl || "https://breadmotion.github.io/WebSite").replace(/\/+$/, "") + "/";
  const files = fs.globSync(["*.html", "en/*.html", "blog/**/*.html", "portfolio/*.html", "en/portfolio/*.html"], {
    cwd: ROOT,
    exclude: ["**/products.html", "**/*.amp.html"],
  });

  for (const file of files) {
    const source = path.join(ROOT, file);
    const dom = new JSDOM(fs.readFileSync(source, "utf8"));
    const document = dom.window.document;
    const publicUrl = new URL(file, base).href;
    let changed = false;
    for (const [selector, attr] of [['link[rel="canonical"]', "href"], ['meta[property="og:url"]', "content"]]) {
      const element = document.querySelector(selector);
      if (element && element.getAttribute(attr) !== publicUrl) {
        element.setAttribute(attr, publicUrl);
        changed = true;
      }
    }
    for (const [selector, attr, inputs, output] of [
      ['link[rel="stylesheet"]', "href", cssFiles, outCss],
      ["script[src]", "src", jsFiles, outJs],
    ]) {
      const nodes = [...document.querySelectorAll(selector)];
      const elements = nodes.filter(element => {
        const value = element.getAttribute(attr);
        return value && !/^(?:[a-z]+:|\/\/)/i.test(value)
          && inputs.includes(path.resolve(path.dirname(source), value));
      });
      if (!elements.length) continue;
      const relative = path.relative(path.dirname(source), output).split(path.sep).join("/");
      const existing = nodes.some(el => el.getAttribute(attr) === relative);
      if (existing) elements.forEach(el => el.remove());
      else {
        elements[0].setAttribute(attr, relative);
        if (attr === "src" && elements.some(el => el.defer)) elements[0].defer = true;
        elements.slice(1).forEach(el => el.remove());
      }
      changed = true;
    }
    if (changed) writeOutput(source, dom.serialize());
    dom.window.close();
  }
}

function run() {
  ensureDist();
  buildCss();
  buildJs();
  updateHtmlReferences();
}

if (require.main === module) run();

module.exports = { run, buildCss, buildJs, updateHtmlReferences };
