const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { JSDOM } = require("jsdom");

const root = path.join(__dirname, "..");
const origin = "https://breadmotion.github.io/WebSite/";

function documentAt(relativePath) {
  const source = fs.readFileSync(path.join(root, relativePath), "utf8");
  return new JSDOM(source, { url: new URL(relativePath, origin).href });
}

test("each portfolio entry links to the same project in both languages", () => {
  const ja = require("../assets/data/portfolioList.json");
  const en = require("../assets/data/portfolioList_en.json");
  const ids = fs.readdirSync(path.join(root, "content/portfolio"))
    .filter(name => /^portfolio_\d+\.md$/.test(name)).map(name => path.basename(name, ".md")).sort();
  const sitemap = fs.readFileSync(path.join(root, "../sitemap.xml"), "utf8");
  for (const [lang, works] of [["ja", ja], ["en", en]]) {
    assert.deepEqual(works.map(work => work.id).sort(), ids);
    const prefix = lang === "en" ? "en/" : "";
    const listing = documentAt(prefix + "portfolio.html");
    const items = JSON.parse(listing.window.document.querySelector("#portfolio-items").textContent);
    assert.deepEqual(items.itemListElement.map(item => item.url), works.map(work => origin + work.contentPath));
    listing.window.close();
    for (const work of works) {
      const relative = "portfolio/" + work.id + ".html";
      assert.equal(work.contentPath, prefix + relative);
      const dom = documentAt(work.contentPath);
      const doc = dom.window.document;
      assert.equal(doc.documentElement.lang, lang);
      assert.equal(doc.querySelector("h1").textContent, work.title);
      assert.equal(doc.querySelector("link[rel=canonical]").href, origin + work.contentPath);
      assert.equal(doc.querySelector("link[hreflang=ja]").href, origin + relative);
      assert.equal(doc.querySelector("link[hreflang=en]").href, origin + "en/" + relative);
      assert.ok(sitemap.includes("<loc>" + origin + work.contentPath + "</loc>"));
      dom.window.close();
    }
    const home = documentAt(prefix + "index.html");
    const featured = home.window.document.querySelector(".featured-link").href;
    assert.ok(works.some(work => origin + work.contentPath === featured));
    home.window.close();
  }
});
