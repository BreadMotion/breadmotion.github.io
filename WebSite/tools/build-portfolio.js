/**
 * @file build-portfolio.js
 * @description Markdown からポートフォリオページ HTML と portfolioList.json を生成するスクリプト
 * @summary
 *   - content/portfolio 内の .md ファイルを読み込み、portfolio/ ディレクトリに HTML を生成
 *   - サムネイル画像のダウンロードと管理（Base64、URL、ローカルパス対応）
 *   - assets/data/portfolioList.json の更新
 * @recent_changes
 *   - 簡易ロガー関数を追加（本番環境では verbose ログを抑制）
 *   - 冗長なコンソール出力を削減
 */

const fs = require("fs");
const writeOutput = require("./write-output");
const { renderCards, resolveThumbnail, escapeHtml } = require("./markdown-media");
const path = require("path");
const matter = require("./frontmatter");

// ───────────────────────────────────────────────────────────────
// 簡易ロガー: NODE_ENV !== 'production' の場合のみ verbose 出力
// ───────────────────────────────────────────────────────────────
const isProduction = process.env.NODE_ENV === "production";
const logger = {
  info: (msg) =>
    !isProduction && console.log(`[INFO] ${msg}`),
  warn: (msg) => console.warn(`[WARN] ${msg}`),
  error: (msg) => console.error(`[ERROR] ${msg}`),
  success: (msg) => console.log(`[SUCCESS] ${msg}`),
};

const ROOT = path.join(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "content", "portfolio");
const OUTPUT_DIR = path.join(ROOT, "portfolio");
const LIST_JSON = path.join(
  ROOT,
  "assets",
  "data",
  "portfolioList.json",
);

const THUMBNAIL_DIR = path.join(
  ROOT,
  "assets",
  "img",
  "thumbnails",
);

// 作品ページ HTML テンプレート
function createHtml({
  id,
  title,
  description,
  date,
  category,
  role,
  tech,
  tags = [],
  bodyHtml,
}) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description || "");
  const safeDate = escapeHtml(date || "");
  const safeCategory = escapeHtml(category || "");
  const safeRole = escapeHtml(role || "");
  const safeTech = escapeHtml(tech || "");

  // tags を配列として正規化・エスケープ（既にある場合）
  const safeTagsArr = Array.isArray(tags)
    ? tags
        .map((t) => String(t).trim())
        .filter(Boolean)
        .map((t) => escapeHtml(t))
    : String(tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => escapeHtml(t));

  const tagsHtml = safeTagsArr.length
    ? `<p class="work-detail__tags">${safeTagsArr
        .map(
          (t) =>
            `<a class="tag" href="../portfolio.html?tag=${encodeURIComponent(
              t,
            )}">${t}</a>`,
        )
        .join(" ")}</p>`
    : "";

  // meta 部分は存在する要素だけを配列に入れて " / " で join する
  const metaParts = [];
  if (safeDate) metaParts.push(safeDate);
  if (safeCategory) metaParts.push(safeCategory);
  if (safeRole) metaParts.push(`Role: ${safeRole}`);
  const metaText = metaParts.join(" / ");

  return `<!doctype html>
<html lang="ja">
  <head prefix="og: https://ogp.me/ns#">
    <meta charset="UTF-8" />
    <title>${safeTitle} | PanKUN Portfolio</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${safeDesc}" />
    <link rel="canonical" href="https://breadmotion.github.io/WebSite/portfolio/${id}.html" />

    <!-- Performance hints -->
    <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
    <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossorigin>
    <link rel="preload" as="image" href="https://breadmotion.github.io/WebSite/assets/img/ogp.png">


    <meta property="og:title" content="${safeTitle} | PanKUN Portfolio" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="https://breadmotion.github.io/WebSite/portfolio/${id}.html" />
    <meta property="og:image" content="https://breadmotion.github.io/WebSite/assets/img/ogp.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:site_name" content="PanKUN" />
    <meta property="og:email" content="pankun.dev@gmail.com" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="https://breadmotion.github.io/WebSite/assets/img/ogp.png" />

    <script type="application/ld+json">${JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: safeTitle,
        description: safeDesc,
        image: [
          `https://breadmotion.github.io/WebSite/assets/img/ogp.png`,
        ],
        url: `https://breadmotion.github.io/WebSite/portfolio/${id}.html`,
        datePublished: date || undefined,
        author: {
          "@type": "Person",
          name: "PanKUN",
          url: "https://breadmotion.github.io/WebSite/",
          sameAs: [
            "https://github.com/breadmotion",
            "https://x.com/pankun2000_",
          ],
        },
      },
      null,
      2,
    )}</script>

    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <link rel="icon" type="image/png" href="/WebSite/assets/img/favicon-32.png" sizes="32x32" />
    <link rel="icon" type="image/png" href="/WebSite/assets/img/favicon-192.png" sizes="192x192" />

    <link rel="stylesheet" href="../assets/dist/styles.min.css" />
  </head>
  <body data-page="portfolio">
    <div class="page-shell">
      <main id="main-content" class="main-container">
        <article class="work-detail reveal-on-scroll">
          <header class="work-detail__header">
            <p class="work-detail__meta">${metaText}</p>
            <h1 class="work-detail__title">${safeTitle}</h1>
            ${
              safeDesc
                ? `<p class="work-detail__description">${safeDesc}</p>`
                : ""
            }
            ${
              safeTech
                ? `<p class="work-detail__meta">Tech: ${safeTech}</p>`
                : ""
            }
            ${tagsHtml}
          </header>

          <section class="work-detail__body markdown-body">
${bodyHtml}
          </section>
        </article>
      </main>
    </div>


    <script src="../assets/js/x-feed.js" defer></script>
    <script src="../assets/js/layout.js" defer></script>
    <script src="../assets/dist/scripts.min.js" defer></script>

    <canvas id="menuAnimationCanvas"></canvas>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.4.0/p5.min.js" integrity="sha384-DNa3EMEwCbXdWesI58M+KapvoPndaEq/H61SjvIbqhxlLG0vGzqAF3htFLNBL+Z2" crossorigin="anonymous" defer></script>
    <script src="../assets/js/particles.js" defer></script>
  </body>
</html>`;
}

// メイン処理（marked は ESM なので dynamic import）
(async () => {
  const { marked } = await import("marked");

  // 出力先ディレクトリが無ければ作る
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  if (!fs.existsSync(THUMBNAIL_DIR)) {
    fs.mkdirSync(THUMBNAIL_DIR, { recursive: true });
  }

  const works = [];
  const files = fs.existsSync(CONTENT_DIR)
    ? fs
        .readdirSync(CONTENT_DIR)
        .filter((f) => f.endsWith(".md"))
    : [];

  for (const file of files) {
    const id = path.basename(file, ".md"); // work_0001 など
    const fullPath = path.join(CONTENT_DIR, file);
    const raw = fs.readFileSync(fullPath, "utf8");

    const { data, content: rawContent } = matter(raw);

    const htmlBody = marked.parse(await renderCards(rawContent));

    const title = data.title || id;
    const description = data.description || "";
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date || "";
    const category = data.category || "";
    const role = data.role || "";
    const tech = data.tech || "";
    const thumbnail = await resolveThumbnail(data.thumbnail || "", id, THUMBNAIL_DIR);

    const tagsRaw = data.tags || [];
    const tags = Array.isArray(tagsRaw)
      ? tagsRaw
      : String(tagsRaw)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    const links = Array.isArray(data.links)
      ? data.links
      : [];
    const relPath = `portfolio/${id}.html`;

    // 個別作品 HTML を書き出し（tags を渡す）
    const html = createHtml({
      id,
      title,
      description,
      date,
      category,
      role,
      tech,
      tags, // ← ここで渡す
      bodyHtml: htmlBody,
    });

    writeOutput(
      path.join(OUTPUT_DIR, `${id}.html`),
      html,
    );
    logger.info(`Generated: portfolio/${id}.html`);

    // 一覧用データ
    works.push({
      id,
      title,
      date,
      category,
      role,
      description,
      tech,
      tags,
      thumbnail,
      links,
      contentPath: relPath,
    });
  }

  // 日付で新しい順（YYYY-MM-DD 前提）
  works.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  // JSON に書き出し
  writeOutput(
    LIST_JSON,
    JSON.stringify(works, null, 2),
  );
  logger.success("Updated: assets/data/portfolioList.json");

})().catch((err) => {
  logger.error(err.message);
  process.exit(1);
});
