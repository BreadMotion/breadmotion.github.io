/**
 * @file translate-static.js
 * @description 静的 HTML ファイルを多言語化（英語版生成）するスクリプト
 * @summary
 *   - 対象 HTML ファイルを読み込み、DOM を更新
 *   - locales/static.js の翻訳データを適用
 *   - パスの調整、canonical URL、hreflang タグの追加
 *   - en/ ディレクトリに英語版 HTML を出力
 * @recent_changes
 *   - 簡易ロガー関数を追加（本番環境では verbose ログを抑制）
 *   - 冗長なコンソール出力を削減
 */

const fs = require("fs");
const writeOutput = require("./write-output");
const path = require("path");
const { JSDOM } = require("jsdom");
const locales = require("./locales/static");

// ───────────────────────────────────────────────────────────────
// 簡易ロガー: NODE_ENV !== 'production' の場合のみ verbose 出力
// ───────────────────────────────────────────────────────────────
const isProduction = process.env.NODE_ENV === "production";
const logger = {
  info: (msg) => !isProduction && console.log(`[INFO] ${msg}`),
  warn: (msg) => console.warn(`[WARN] ${msg}`),
  error: (msg) => console.error(`[ERROR] ${msg}`),
  success: (msg) => console.log(`[SUCCESS] ${msg}`),
};

const ROOT = path.join(__dirname, "..");
const DIST_DIR = path.join(ROOT, "en");
const BASE_URL = "https://breadmotion.github.io/WebSite";

// Files to process
const TARGET_FILES = [
  "index.html",
  "blog.html",
  "portfolio.html",
  "contact.html",
];

// Ensure output directory exists
if (!fs.existsSync(DIST_DIR)) {
  fs.mkdirSync(DIST_DIR, { recursive: true });
}

function processFile(filename) {
  const srcPath = path.join(ROOT, filename);
  if (!fs.existsSync(srcPath)) {
    logger.warn(`Source file not found: ${filename}`);
    return;
  }

  const content = fs.readFileSync(srcPath, "utf8");
  const dom = new JSDOM(content);
  const document = dom.window.document;
  const locale = locales.en;
  applyTranslations(document, locale.common);
  applyTranslations(document, locale[filename.replace(".html", "")]);
  // External embeds display the author's original text. Keep the translated link on the English home page.
  for (const embed of document.querySelectorAll("#xMediaFeed blockquote")) {
    const link = embed.querySelector("a[href]");
    if (link) embed.replaceWith(link);
  }
  adjustPaths(document);
  if (filename === "portfolio.html" || filename === "index.html") {
    translatePortfolioMetadata(document);
  }

  document.querySelector('link[rel="amphtml"]')?.remove();
  const enUrl = `${BASE_URL}/en/${filename}`;
  const jaUrl = `${BASE_URL}/${filename}`;
  const canonical = document.querySelector('link[rel="canonical"]') || document.createElement("link");
  canonical.rel = "canonical";
  canonical.href = enUrl;
  if (!canonical.isConnected) document.head.append(canonical);
  document.querySelector('meta[property="og:url"]')?.setAttribute("content", enUrl);
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => link.remove());
  for (const [lang, url] of [["ja", jaUrl], ["en", enUrl], ["x-default", jaUrl]]) {
    const link = document.createElement("link");
    link.rel = "alternate";
    link.hreflang = lang;
    link.href = url;
    document.head.append(link);
  }

  writeOutput(path.join(DIST_DIR, filename), dom.serialize());
  dom.window.close();
  logger.success(`Generated: en/${filename}`);
}

function applyTranslations(document, translations = {}) {
  for (const [selector, value] of Object.entries(translations)) {
    const match = /^(.*):contains\('([^']*)'\)$/.exec(selector);
    for (const el of document.querySelectorAll(match ? match[1] : selector)) {
      if (match && !el.textContent.includes(match[2])) continue;
      if (typeof value === "string") el.innerHTML = value;
      else el.setAttribute(value.attr, value.value);
    }
  }
}

function translatePortfolioMetadata(document) {
  const englishUrl = url => url.replace(BASE_URL + "/", BASE_URL + "/en/");
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    const schema = JSON.parse(script.textContent);
    schema.inLanguage = "en";
    if (schema.url) schema.url = englishUrl(schema.url);
    if (schema["@type"] === "CollectionPage") {
      schema.name = "PanKUN Portfolio";
      schema.description = document.querySelector('meta[name="description"]').content;
    }
    if (schema["@type"] === "BreadcrumbList") {
      for (const item of schema.itemListElement) {
        item.name = item.position === 1 ? "Home" : "Portfolio";
        item.item = englishUrl(item.item);
      }
    }
    if (schema["@type"] === "ItemList") {
      schema.name = "PanKUN Projects";
      for (const item of schema.itemListElement) item.url = englishUrl(item.url);
    }
    script.textContent = "\n" + JSON.stringify(schema, null, 2) + "\n        ";
  }
}

function adjustPaths(document) {
  for (const attr of ["src", "href", "data-nav"]) {
    for (const el of document.querySelectorAll(`[${attr}]`)) {
      const value = el.getAttribute(attr);
      if (/^(?:assets|partials)\//.test(value) || value === "favicon.ico") {
        el.setAttribute(attr, `../${value}`);
      }
    }
  }
  for (const el of document.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]')) {
    if (el.content.startsWith("assets/")) el.content = `${BASE_URL}/${el.content}`;
  }
}

// Run
TARGET_FILES.forEach((file) => {
  processFile(file);
});
