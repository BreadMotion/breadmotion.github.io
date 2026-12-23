const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const sharp = require("sharp");
const { randomUUID } = require("node:crypto");
const previews = require("./link-previews.json");

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

// Review new origins before allowing the build machine to connect to them.
const mediaHosts = new Set([
  "ai.google.dev", "breadmotion.github.io", "cdn-ak.f.st-hatena.com",
  "en.cppreference.com", "en.wikipedia.org", "game-creators.camp", "github.com",
  "images.icon-icons.com", "ja.wikipedia.org", "learn.microsoft.com",
  "play-lh.googleusercontent.com", "refactoring.guru", "shared.fastly.steamstatic.com",
  "sourcemaking.com", "store.steampowered.com", "upload.wikimedia.org",
  "user-attachments.githubusercontent.com", "www.vhv.rs", "www.youtube.com", "zed.dev",
]);
const maxImageBytes = 8 * 1024 * 1024;
const fallbackImage = "assets/img/ogp.png";

async function download(source, maxBytes, signal) {
  let url = new URL(source);
  for (let redirects = 0; redirects <= 4; redirects++) {
    if (url.protocol !== "https:" || url.port || url.username || url.password || !mediaHosts.has(url.hostname)) {
      throw new Error("Unapproved media origin");
    }
    const response = await fetch(url, { signal, redirect: "manual" });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      await response.body?.cancel();
      const location = response.headers.get("location");
      if (!location) throw new Error("Missing redirect location");
      url = new URL(location, url);
      continue;
    }
    if (!response.ok || !response.body || Number(response.headers.get("content-length")) > maxBytes) {
      await response.body?.cancel();
      throw new Error("Media download rejected");
    }
    const chunks = [];
    let bytes = 0;
    for await (const chunk of response.body) {
      bytes += chunk.length;
      if (bytes > maxBytes) throw new Error("Media size limit exceeded");
      chunks.push(chunk);
    }
    return { url, buffer: Buffer.concat(chunks, bytes) };
  }
  throw new Error("Too many media redirects");
}

const pending = new Map();
async function fetchPreview(url) {
  if (previews[url]) return previews[url];
  if (process.env.SITE_OFFLINE === "1") return {};
  if (!pending.has(url)) pending.set(url, loadPreview(url));
  return pending.get(url);
}

async function loadPreview(url) {
  try {
    const { url: finalUrl, buffer } = await download(url, 1024 * 1024, AbortSignal.timeout(5000));
    const doc = JSDOM.fragment(buffer.toString("utf8"));
    const image = doc.querySelector('meta[property="og:image"]')?.content;
    const imageUrl = image ? new URL(image, finalUrl) : null;
    return {
      title: doc.querySelector('meta[property="og:title"]')?.content || doc.querySelector("title")?.textContent,
      description: doc.querySelector('meta[property="og:description"],meta[name="description"]')?.content,
      image: imageUrl?.protocol === "https:" ? imageUrl.href : undefined,
    };
  } catch {
    return {};
  }
}

async function renderCards(markdown) {
  // Some authors paste the full X embed, including parentheses in the tweet text.
  let content = markdown.replace(/\[!X\]\((<blockquote\b[\s\S]*?<\/blockquote>)(?:\s*<script\b[^>]*>[\s\S]*?<\/script>)?\s*\)/gi, "$1");
  const pattern = /\[!(CARD|WILDCARD|X)\]\(((?:https?:\/\/|\/WebSite\/)[^\s)]+?)(?:\s+"([^"]*)")?\)/g;
  const matches = [...content.matchAll(pattern)];
  for (const [markup, kind, url, label] of matches) {
    const target = new URL(url, "https://breadmotion.github.io");
    const href = escapeHtml(target.origin === "https://breadmotion.github.io" ? target.pathname + target.search + target.hash : url);
    if (kind === "X") {
      content = content.replace(markup, () => `<blockquote class="twitter-tweet" data-theme="dark" data-dnt="true"><a href="${href}">View on X</a></blockquote>`);
      continue;
    }
    const info = await fetchPreview(target.href);
    const domain = escapeHtml(target.hostname);
    const title = escapeHtml(label || info.title || url);
    const image = info.image ? `<img src="${escapeHtml(info.image)}" alt="" loading="lazy">` : "";
    const body = kind === "WILDCARD"
      ? `<span class="og-image-wide">${image}<span class="og-title-overlay">${title}</span></span><span class="og-site-footer">${domain}</span>`
      : `<span class="og-thumbnail">${image}</span><span class="og-content"><span class="og-site">${domain}</span><span class="og-title">${title}</span><span class="og-description">${escapeHtml(info.description)}</span></span>`;
    const wide = kind === "WILDCARD" ? " wide" : "";
    content = content.replace(markup, () => `<a class="og-card${wide}" href="${href}" target="_blank" rel="noopener noreferrer">${body}</a>`);
  }
  return content;
}

function rasterFormat(buffer) {
  const signature = buffer.subarray(0, 12);
  if (signature.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (signature.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return "jpeg";
  if (/^GIF8[79]a/.test(signature.toString("latin1"))) return "gif";
  if (signature.toString("ascii", 0, 4) === "RIFF" && signature.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

async function saveImage(buffer, id, directory) {
  // Limit the decoder to raster inputs. Re-encoding strips trailing data and metadata.
  const format = rasterFormat(buffer);
  if (!format) throw new Error("Unsupported thumbnail format");
  const filename = id + "." + (format === "jpeg" ? "jpg" : format);
  const target = path.join(directory, filename);
  const tmp = target + "." + randomUUID() + ".tmp";
  try {
    const info = await sharp(buffer, { limitInputPixels: 16000000, animated: true, failOn: "warning" })
      .toFormat(format).toFile(tmp);
    if (info.size > maxImageBytes) throw new Error("Decoded thumbnail is too large");
    await fs.promises.rename(tmp, target);
  } finally {
    await fs.promises.rm(tmp, { force: true });
  }
  return "assets/img/thumbnails/" + filename;
}

async function resolveThumbnail(source, id, directory) {
  if (!source) return source;
  if (typeof source !== "string") return fallbackImage;
  if (source.startsWith("assets/img/") && !source.split("/").includes("..")) return source;
  try {
    if (source.startsWith("data:")) {
      if (source.length > Math.ceil(maxImageBytes / 3) * 4 + 64) throw new Error("Image too large");
      const match = /^data:image\/(?:png|jpe?g|gif|webp);base64,([a-zA-Z0-9+/]+=*)$/.exec(source);
      if (!match) throw new Error("Unsupported inline thumbnail");
      return await saveImage(Buffer.from(match[1], "base64"), id, directory);
    }
    const url = new URL(source);
    if (url.protocol !== "https:" || url.port || url.username || url.password || !mediaHosts.has(url.hostname)) return fallbackImage;
    for (const ext of ["png", "jpg", "jpeg", "webp", "gif"]) {
      const filename = id + "." + ext;
      if (fs.existsSync(path.join(directory, filename))) return "assets/img/thumbnails/" + filename;
    }
    if (process.env.SITE_OFFLINE === "1") return source;
    const { buffer } = await download(url, maxImageBytes, AbortSignal.timeout(10000));
    return await saveImage(buffer, id, directory);
  } catch {
    console.warn("Could not validate thumbnail for " + id);
    return fallbackImage;
  }
}

module.exports = { renderCards, resolveThumbnail, escapeHtml };
