const fs = require("fs");
const writeOutput = require("./write-output");
const { renderCards, resolveThumbnail, escapeHtml } = require("./markdown-media");
const path = require("path");
const matter = require("./frontmatter");

const ROOT = path.join(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "content", "portfolio");
const PUBLIC_ROOT = "https://breadmotion.github.io/WebSite";

const THUMBNAIL_DIR = path.join(
  ROOT,
  "assets",
  "img",
  "thumbnails",
);

// 作品ページ HTML テンプレート
function createHtml({
  id,
  lang,
  title,
  description,
  date,
  category,
  role,
  tech,
  tags = [],
  bodyHtml,
}) {
  const isEnglish = lang === "en";
  const assets = isEnglish ? "../../assets" : "../assets";
  const pathName = `portfolio/${id}.html`;
  const jaUrl = `${PUBLIC_ROOT}/${pathName}`;
  const enUrl = `${PUBLIC_ROOT}/en/${pathName}`;
  const pageUrl = isEnglish ? enUrl : jaUrl;
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description || "");
  const safeDate = escapeHtml(date || "");
  const safeCategory = escapeHtml(category || "");
  const safeRole = escapeHtml(role || "");
  const safeTech = escapeHtml(tech || "");

  const tagsHtml = tags.length
    ? `<p class="work-detail__tags">${tags.map(tag =>
        `<a class="tag" href="../portfolio.html?tag=${encodeURIComponent(tag)}">${escapeHtml(tag)}</a>`
      ).join(" ")}</p>`
    : "";

  // meta 部分は存在する要素だけを配列に入れて " / " で join する
  const metaParts = [];
  if (safeDate) metaParts.push(safeDate);
  if (safeCategory) metaParts.push(safeCategory);
  if (safeRole) metaParts.push(`${isEnglish ? "Role" : "担当"}: ${safeRole}`);
  const metaText = metaParts.join(" / ");

  return `<!doctype html>
<html lang="${lang}">
  <head prefix="og: https://ogp.me/ns#">
    <meta charset="UTF-8" />
    <title>${safeTitle} | PanKUN Portfolio</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${safeDesc}" />
    <link rel="canonical" href="${pageUrl}" />
    <link rel="alternate" hreflang="ja" href="${jaUrl}" />
    <link rel="alternate" hreflang="en" href="${enUrl}" />
    <link rel="alternate" hreflang="x-default" href="${jaUrl}" />

    <!-- Performance hints -->
    <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
    <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossorigin>
    <link rel="preload" as="image" href="https://breadmotion.github.io/WebSite/assets/img/ogp.png">


    <meta property="og:title" content="${safeTitle} | PanKUN Portfolio" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${pageUrl}" />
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
        name: title,
        description,
        inLanguage: lang,
        image: [
          `https://breadmotion.github.io/WebSite/assets/img/ogp.png`,
        ],
        url: pageUrl,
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
    ).replace(/</g, "\\u003c")}</script>

    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <link rel="icon" type="image/png" href="/WebSite/assets/img/favicon-32.png" sizes="32x32" />
    <link rel="icon" type="image/png" href="/WebSite/assets/img/favicon-192.png" sizes="192x192" />

    <link rel="stylesheet" href="${assets}/dist/styles.min.css" />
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
                ? `<p class="work-detail__meta">${isEnglish ? "Technology" : "使用技術"}: ${safeTech}</p>`
                : ""
            }
            ${tagsHtml}
          </header>

          <section class="work-detail__body markdown-body">
${bodyHtml}
          </section>
        </article>
        <p><a href="../portfolio.html">${isEnglish ? "Back to all projects" : "作品一覧へ戻る"}</a></p>
      </main>
    </div>


    <script src="${assets}/js/x-feed.js" defer></script>
    <script src="${assets}/js/layout.js" defer></script>
    <script src="${assets}/dist/scripts.min.js" defer></script>

    <canvas id="menuAnimationCanvas"></canvas>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.4.0/p5.min.js" integrity="sha384-DNa3EMEwCbXdWesI58M+KapvoPndaEq/H61SjvIbqhxlLG0vGzqAF3htFLNBL+Z2" crossorigin="anonymous" defer></script>
    <script src="${assets}/js/particles.js" defer></script>
  </body>
</html>`;
}

function updateListSchema(lang, works) {
  const file = path.join(ROOT, lang === "en" ? "en/portfolio.html" : "portfolio.html");
  const html = fs.readFileSync(file, "utf8");
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: lang === "en" ? "PanKUN Projects" : "PanKUN 作品一覧",
    inLanguage: lang,
    itemListElement: works.map((work, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: PUBLIC_ROOT + "/" + work.contentPath,
    })),
  };
  const block = /(<script id="portfolio-items" type="application\/ld\+json">)[\s\S]*?(<\/script>)/;
  if (!block.test(html)) throw new Error("Missing portfolio-items in " + file);
  writeOutput(file, html.replace(block, (_, start, end) =>
    start + "\n" + JSON.stringify(schema, null, 2) + "\n        " + end));
}

// Content paths in both indexes are relative to the WebSite root.
async function build() {
  const { marked } = await import("marked");
  const lists = { ja: [], en: [] };
  const files = fs.readdirSync(CONTENT_DIR).filter(file => /^portfolio_\d+\.md$/.test(file)).sort();
  fs.mkdirSync(THUMBNAIL_DIR, { recursive: true });
  for (const file of files) {
    const id = path.basename(file, ".md");
    const original = matter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
    const english = matter(fs.readFileSync(path.join(CONTENT_DIR, id + ".en.md"), "utf8"));
    const data = original.data;
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date || "";
    const tags = (Array.isArray(data.tags) ? data.tags : String(data.tags || "").split(","))
      .map(tag => String(tag).trim()).filter(Boolean);
    const thumbnail = await resolveThumbnail(data.thumbnail || "", id, THUMBNAIL_DIR);
    for (const [lang, source] of [["ja", original], ["en", english]]) {
      const { title, role, description } = source.data;
      if (!title || !role || !description || !source.content.trim()) {
        throw new Error(`${id} (${lang}): title, role, description and body are required`);
      }
      const prefix = lang === "en" ? "en/" : "";
      const contentPath = `${prefix}portfolio/${id}.html`;
      const work = {
        id, title, date, category: data.category || "", role, description,
        tech: data.tech || "", platform: data.platform || "", tags, thumbnail,
        links: Array.isArray(source.data.links) ? source.data.links : [], contentPath,
      };
      const bodyHtml = marked.parse(await renderCards(source.content));
      const destination = path.join(ROOT, contentPath);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      writeOutput(destination, createHtml({ ...work, lang, bodyHtml }));
      lists[lang].push(work);
    }
  }

  for (const [lang, works] of Object.entries(lists)) {
    works.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    const filename = lang === "en" ? "portfolioList_en.json" : "portfolioList.json";
    writeOutput(path.join(ROOT, "assets", "data", filename), JSON.stringify(works, null, 2));
    updateListSchema(lang, works);
    console.log(`Generated ${works.length} projects and ${filename}`);
  }
}

build().catch(err => {
  console.error(err.message);
  process.exitCode = 1;
});
