/**
 * top.js
 * --------------------------------------------------
 * トップページ専用スクリプト。
 * 最新ブログ/ポートフォリオ一覧を表示。
 * --------------------------------------------------
 */
function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const y = d.getFullYear();
  const m = ("0" + (d.getMonth() + 1)).slice(-2);
  const da = ("0" + d.getDate()).slice(-2);
  return `${y}/${m}/${da}`;
}

document.addEventListener("DOMContentLoaded", async () => {
  const blogListEl = document.getElementById(
    "homeLatestBlog",
  );
  const portListEl = document.getElementById(
    "homeLatestPortfolio",
  );
  if (!blogListEl && !portListEl) return;
  const isEn = document.documentElement.lang === "en";
  const relativePrefix = isEn ? "../" : "";

  if (blogListEl) {
    blogListEl.innerHTML = "";
    try {
      const jsonPath = isEn
        ? `${relativePrefix}assets/data/blogList_en.json`
        : `${relativePrefix}assets/data/blogList.json`;

      const res = await fetch(jsonPath);
      if (!res.ok) throw new Error(res.statusText);
      const posts = await res.json();

      posts.sort((a, b) => {
        const da = a.date ? new Date(a.date) : new Date(0);
        const db = b.date ? new Date(b.date) : new Date(0);
        return db - da;
      });

      const latest = posts.slice(0, 3);

      if (latest.length === 0) {
        blogListEl.innerHTML =
          isEn ? "<li>No articles yet.</li>" : "<li>まだ記事がありません。</li>";
      } else {
        latest.forEach((post) => {
          const li = document.createElement("li");
          li.className = "home-latest-item";

          const a = document.createElement("a");
          a.className = "home-latest-link";
          a.href = relativePrefix + post.contentPath;

          const titleSpan = document.createElement("span");
          titleSpan.className = "home-latest-link-title";
          titleSpan.textContent = post.title;

          const metaSpan = document.createElement("span");
          metaSpan.className = "home-latest-link-meta";
          const categoryText = post.category
            ? ` / ${post.category}`
            : "";
          const dateText = formatDate(post.date);
          metaSpan.textContent = `${dateText}${categoryText}`;

          const div = document.createElement("div");
          div.className = "home-latest-link-thumbnail";

          const img = document.createElement("img");
          img.src = new URL(post.thumbnail || "assets/img/ogp.png", new URL(relativePrefix || "./", location.href));
          img.alt = "";
          img.loading = "lazy";

          a.appendChild(titleSpan);
          a.appendChild(metaSpan);
          a.appendChild(div);
          li.appendChild(a);
          blogListEl.appendChild(li);
          div.appendChild(img);
        });
      }
    } catch (err) {
      console.error("home latest blog error:", err);
      blogListEl.innerHTML =
        isEn ? "<li>Could not load the articles.</li>" : "<li>ブログ一覧を読み込めませんでした。</li>";
    }
  }

  if (portListEl) {
    portListEl.innerHTML = "";
    try {
      const res = await fetch(
        `${relativePrefix}assets/data/portfolioList${isEn ? "_en" : ""}.json`,
      );
      if (!res.ok) throw new Error(res.statusText);
      const works = await res.json();

      const featured = document.querySelector(".featured-link");
      const latest = works.filter((work) => !featured || new URL(relativePrefix + work.contentPath, location.href).href !== featured.href).slice(0, 3);

      if (latest.length === 0) {
        portListEl.innerHTML =
          isEn ? "<li>No projects yet.</li>" : "<li>まだ作品がありません。</li>";
      } else {
        latest.forEach((work) => {
          const li = document.createElement("li");
          li.className = "home-latest-item";

          const a = document.createElement("a");
          a.setAttribute("data-no-preview", "");
          a.href = relativePrefix + work.contentPath;

          a.addEventListener("click", (e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            if (
              work.contentPath &&
              window.openPortfolioModal
            ) {
              e.preventDefault();
              const contentPath =
                relativePrefix + work.contentPath;

              // On the top page, if a tag link in the modal is clicked,
              // navigate to the portfolio list page with that tag filtered.
              const linkHandler = (tag) => {
                const portfolioUrl = "portfolio.html";
                if (tag) {
                  window.location.href = `${portfolioUrl}?tag=${encodeURIComponent(
                    tag,
                  )}`;
                } else {
                  window.location.href = portfolioUrl;
                }
              };

              window.openPortfolioModal(
                contentPath,
                isEn,
                linkHandler,
              );
            }
          });

          const titleSpan = document.createElement("span");
          titleSpan.className = "home-latest-link-title";
          titleSpan.textContent = work.title;

          const metaSpan = document.createElement("span");
          metaSpan.className = "home-latest-link-meta";
          const parts = [];
          if (work.tech) parts.push(work.tech);
          if (work.platform) parts.push(work.platform);
          metaSpan.textContent = parts.join(" / ");

          a.appendChild(titleSpan);
          a.appendChild(metaSpan);

          if (work.thumbnail) {
            const div = document.createElement("div");
            div.className = "home-latest-link-thumbnail";
            const img = document.createElement("img");
            img.src = relativePrefix + work.thumbnail;
            img.alt = "";
            div.appendChild(img);
            a.appendChild(div);
          }

          li.appendChild(a);
          portListEl.appendChild(li);
        });
      }
    } catch (err) {
      console.error("home latest portfolio error:", err);
      portListEl.innerHTML =
        isEn ? "<li>Could not load the projects.</li>" : "<li>作品一覧を読み込めませんでした。</li>";
    }
  }
});
