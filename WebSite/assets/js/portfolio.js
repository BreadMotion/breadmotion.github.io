/**
 * portfolio.js
 * --------------------------------------------------
 * ポートフォリオ一覧ページ用スクリプト。
 * 作品のフィルタリング、検索、モーダル表示を管理。
 * --------------------------------------------------
 */
document.addEventListener("DOMContentLoaded", () => {
  const isEnglish = document.documentElement.lang === "en";
  const listEl = document.getElementById("portfolioList");
  const emptyEl = document.getElementById(
    "portfolioEmptyMessage",
  );
  const searchInput = document.getElementById(
    "portfolioSearch",
  );
  const categorySelect = document.getElementById(
    "portfolioCategoryFilter",
  );

  // 変更: #portfolioList が無くてもモーダル等の関数は定義できるようにする
  // hasList が true のときのみ一覧関連の初期化 (loadWorks / render のイベント登録) を行う
  const hasList = !!listEl;

  /** @type {Array<any>} */
  let allWorks = [];
  // 保存しておくことで、モーダル表示後に body/html の overflow を元に戻せる
  let previousBodyOverflow = "";
  let previousHtmlOverflow = "";

  // 追加: モーダル要素参照を明示的に宣言
  let modalOverlay,
    modalContainer,
    modalContent,
    modalCloseBtn;

  // ============================================================
  // モーダル初期化
  // ============================================================
  function initModal() {
    // 既に存在すれば何もしない
    if (modalOverlay) return;

    modalOverlay = document.createElement("div");
    modalOverlay.className = "modal-overlay portfolio-modal";

    modalContainer = document.createElement("div");
    modalContainer.className = "modal-container";

    // 閉じるボタン
    modalCloseBtn = document.createElement("button");
    modalCloseBtn.className = "modal-close";
    modalCloseBtn.innerHTML = "&times;";
    modalCloseBtn.ariaLabel = isEnglish ? "Close project" : "作品を閉じる";
    modalContainer.setAttribute("role", "dialog");
    modalContainer.setAttribute("aria-label", isEnglish ? "Project details" : "作品詳細");

    // コンテンツ領域
    modalContent = document.createElement("div");
    modalContent.className = "modal-content";

    // --- ここで親をスクロール不可、子をスクロール可能に設定 ---
    try {
      // 親コンテナはスクロールさせない（子に委譲）
      modalContainer.style.overflow = "hidden";
      modalContainer.style.overflowY = "hidden";
      // 子は唯一のスクロール領域にする
      modalContent.style.overflow = "auto";
      modalContent.style.overflowY = "auto";
      modalContent.style.maxHeight = "calc(92vh - 48px)";
      modalContent.style.boxSizing = "border-box";
      // ミニマム高さで flex コンテナとの相性を保つ
      modalContent.style.minHeight = "0";
    } catch (_) {}

    modalContainer.appendChild(modalCloseBtn);
    modalContainer.appendChild(modalContent);
    modalOverlay.appendChild(modalContainer);
    document.body.appendChild(modalOverlay);

    // イベント
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) closeModal();
    });

    modalCloseBtn.addEventListener("click", closeModal);

    document.addEventListener("keydown", (e) => {
      if (
        e.key === "Escape" &&
        modalOverlay.classList.contains("is-open")
      ) {
        closeModal();
      }
    });
  }

  // ============================================================
  // モーダル表示処理
  // ============================================================
  async function openModal(contentPath) {
    if (!contentPath) return;

    // ローディング表示
    modalContent.innerHTML =
      `<p role="status">${isEnglish ? "Loading project…" : "作品を読み込んでいます…"}</p>`;

    // 表示
    // Save previous overflow and disable background scrolling (html + body)
    try {
      previousBodyOverflow =
        document.body.style.overflow || "";
      previousHtmlOverflow =
        document.documentElement.style.overflow || "";
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } catch (_) {}
    modalOverlay.classList.add("is-open");
    document.body.classList.add("no-scroll");
    // 再度親/子の overflow 状態を強制して二重スクロールを防ぐ
    try {
      if (modalContainer) {
        modalContainer.style.overflow = "hidden";
        modalContainer.style.overflowY = "hidden";
      }
      if (modalContent) {
        modalContent.style.overflow = "auto";
        modalContent.style.overflowY = "auto";
        modalContent.style.maxHeight = "calc(92vh - 48px)";
      }
    } catch (_) {}

    try {
      // Resolve contentPath to an absolute URL where possible to avoid
      // situations where a.href becomes a file:// absolute URL that fetch cannot use.
      const resolvedUrl = (function () {
        try {
          return new URL(contentPath, location.href).href;
        } catch (e) {
          return contentPath;
        }
      })();

      console.debug("[portfolio] openModal called", {
        contentPath: contentPath,
        resolvedUrl: resolvedUrl,
      });

      // HTML取得（明示的に credentials を含める）
      const res = await fetch(resolvedUrl, {
        credentials: "include",
      });

      if (!res.ok) {
        // 可能な限りデバッグ情報を出す（ボディは短縮）
        const bodySnippet = await res
          .text()
          .then((t) => t.slice(0, 200))
          .catch(() => null);
        console.error("[portfolio] fetch failed", {
          url: resolvedUrl,
          status: res.status,
          statusText: res.statusText,
          bodySnippet: bodySnippet,
        });
        throw new Error(
          `HTTP ${res.status} ${res.statusText}`,
        );
      }

      const text = await res.text();

      // パース
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, "text/html");
      const detail = doc.querySelector(".work-detail");

      if (detail) {
        detail.classList.remove("reveal-on-scroll");
        fixPaths(detail, resolvedUrl);
        hookLinks(detail);
        modalContent.innerHTML = "";
        const pageLink = document.createElement("a");
        pageLink.href = resolvedUrl;
        pageLink.dataset.noPreview = "";
        pageLink.textContent = isEnglish ? "Open full project page" : "作品の個別ページを開く";
        modalContent.append(detail, pageLink);
        window.ensureTwttrLoad?.(detail);
      } else {
        // work-detail が見つからない場合はログを残してエラー扱いにする
        console.warn(
          "[portfolio] work-detail not found in fetched document",
          { url: resolvedUrl },
        );
        throw new Error("Content not found");
      }
    } catch (err) {
      // 詳細ログを残してユーザー向けのメッセージはそのまま表示
      console.error("Modal load error:", err);
      modalContent.innerHTML =
        `<p role="status">${isEnglish ? "Could not load this project." : "作品を読み込めませんでした。"}</p>`;
    }
  }

  function closeModal() {
    modalOverlay.classList.remove("is-open");
    // restore body/html overflow if we changed it
    try {
      document.body.style.overflow =
        previousBodyOverflow || "";
    } catch (_) {}
    try {
      document.documentElement.style.overflow =
        previousHtmlOverflow || "";
    } catch (_) {}
    previousBodyOverflow = "";
    previousHtmlOverflow = "";
    document.body.classList.remove("no-scroll");
    // added inline styles を可能な限りクリーンアップ
    try {
      if (modalContainer) {
        modalContainer.style.removeProperty("overflow");
        modalContainer.style.removeProperty("overflow-y");
      }
      if (modalContent) {
        modalContent.style.removeProperty("overflow");
        modalContent.style.removeProperty("overflow-y");
        modalContent.style.removeProperty("max-height");
        modalContent.style.removeProperty("min-height");
      }
    } catch (_) {}
    // アニメーション後にクリア
    setTimeout(() => {
      if (!modalOverlay.classList.contains("is-open")) {
        modalContent.innerHTML = "";
      }
    }, 300);
  }

  // 外部からモーダルを呼び出すための公開ラッパー
  // - contentPath: モーダルで読み込むページパス（相対パスを想定）
  // - isEn: 言語フラグ（将来の相対パス補正などに使用可能）
  // - linkHandler: モーダル内タグクリック時に呼ばれるコールバック (tag) => void
  window.openPortfolioModal = async function (
    contentPath,
    isEn = false,
    linkHandler = null,
  ) {
    // 外部ハンドラをグローバルへ保存（hookLinks で優先的に呼ばれる）
    if (typeof linkHandler === "function") {
      window.__portfolioModalLinkHandler = linkHandler;
    } else {
      try {
        delete window.__portfolioModalLinkHandler;
      } catch (_) {}
    }

    // モーダル DOM を初期化してコンテンツを開く
    try {
      initModal();
    } catch (err) {
      console.error("initModal error:", err);
    }

    try {
      await openModal(contentPath);
    } catch (err) {
      console.error("openPortfolioModal failed:", err);
    }
  };

  /**
   * 生成されたHTML内の相対パスを補正する
   * "../assets/" -> "assets/"
   * "../portfolio.html" -> "portfolio.html"
   */
  function fixPaths(element, detailUrl) {
    for (const attr of ["src", "href"]) {
      element.querySelectorAll("[" + attr + "]").forEach((node) => {
        const value = node.getAttribute(attr);
        if (value && !value.startsWith("#")) node.setAttribute(attr, new URL(value, detailUrl).href);
      });
    }
  }

  /**
   * モーダル内のリンククリック時の挙動をフック
   *
   * 変更点:
   * - 外部からモーダル開封時に渡されるハンドラ（window.__portfolioModalLinkHandler）があればそちらを優先して呼ぶ
   *   （preview や外部スクリプトからタグクリック時の挙動をカスタムできるようにするため）
   */
  function hookLinks(element) {
    const links = element.querySelectorAll("a.tag");
    links.forEach((a) => {
      const href = a.getAttribute("href");
      // タグリンクの場合 (portfolio.html?tag=xxx)
      if (
        href &&
        new URL(href, location.href).searchParams.has("tag")
      ) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          // クエリパラメータ解析
          // href が "portfolio.html?tag=xxx" の場合など
          const qStart = href.indexOf("?");
          if (qStart !== -1) {
            const search = href.substring(qStart);
            const params = new URLSearchParams(search);
            const tag = params.get("tag");

            if (tag) {
              // 外部ハンドラがあればそれを呼ぶ（preview などの呼び出し元で処理を委譲）
              if (
                typeof window.__portfolioModalLinkHandler ===
                "function"
              ) {
                try {
                  window.__portfolioModalLinkHandler(tag);
                } catch (err) {
                  console.error(
                    "portfolio modal link handler error:",
                    err,
                  );
                }
                // 外部ハンドラへ委譲したのでモーダルは閉じる（必要に応じてカスタムハンドラ側で制御可能）
                if (typeof closeModal === "function")
                  closeModal();
                return;
              }

              if (tag && searchInput) {
                searchInput.value = tag;
                if (categorySelect)
                  categorySelect.value = "";
                render();
                updateUrlParams(tag, "");
                closeModal();
              }
            }
          }
        });
      }
    });
  }

  // ============================================================
  // 一覧表示ロジック (既存)
  // ============================================================

  function readInitialParams() {
    const params = new URLSearchParams(location.search);
    const tag = params.get("tag") || "";
    const q = params.get("q") || "";
    const category = params.get("category") || "";

    const initial = tag || q;
    if (searchInput && initial) searchInput.value = initial;
    if (categorySelect && category)
      categorySelect.value = category;
  }

  function updateUrlParams(keyword, category) {
    const params = new URLSearchParams();
    if (keyword) params.set("q", keyword);
    if (category) params.set("category", category);
    const newUrl =
      location.pathname +
      (params.toString() ? "?" + params.toString() : "");
    history.replaceState(null, "", newUrl);
  }

  async function loadWorks() {
    try {
      const relativePrefix = isEnglish ? "../" : "";

      const res = await fetch(
        `${relativePrefix}assets/data/portfolioList${isEnglish ? "_en" : ""}.json`,
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rawWorks = await res.json();

      allWorks = rawWorks.map((work) => {
        if (isEnglish) {
          return {
            ...work,
            thumbnail:
              work.thumbnail &&
              !work.thumbnail.startsWith("http")
                ? `${relativePrefix}${work.thumbnail}`
                : work.thumbnail,
            contentPath: work.contentPath
              ? `${relativePrefix}${work.contentPath}`
              : work.contentPath,
          };
        }
        return work;
      });

      readInitialParams();
      render();
    } catch (err) {
      console.error("Failed to load portfolio list:", err);
      if (emptyEl) {
        emptyEl.textContent =
          isEnglish ? "Could not load the projects." : "作品一覧の読み込みに失敗しました。";
        emptyEl.style.display = "block";
      }
    }
  }

  function render() {
    const keyword = (searchInput?.value || "")
      .trim()
      .toLowerCase();
    const categoryFilter = (
      categorySelect?.value || ""
    ).trim();

    const filtered = allWorks.filter((work) => {
      if (
        categoryFilter &&
        work.category !== categoryFilter
      )
        return false;

      if (keyword) {
        const tags = Array.isArray(work.tags)
          ? work.tags
          : String(work.tags || "")
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);

        const haystack = [
          work.title || "",
          work.description || "",
          work.category || "",
          work.role || "",
          work.tech || "",
          ...tags,
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(keyword)) return false;
      }

      return true;
    });

    updateUrlParams(keyword, categoryFilter);

    listEl.innerHTML = "";

    if (!filtered.length) {
      if (emptyEl) emptyEl.style.display = "block";
      return;
    }
    if (emptyEl) emptyEl.style.display = "none";

    filtered.forEach((work) => {
      const card = document.createElement("article");
      card.className =
        "card card--clickable portfolio-card";

      // サムネイル
      if (work.thumbnail) {
        const thumb = document.createElement("div");
        thumb.className = "card__thumb";
        const img = document.createElement("img");
        img.src = work.thumbnail;
        img.alt = work.title || "";
        thumb.appendChild(img);
        card.appendChild(thumb);
      }

      const body = document.createElement("div");
      body.className = "card__body";

      // メタ情報 (日付 / カテゴリ)
      const meta = document.createElement("p");
      meta.className = "card__meta";
      const dateText = work.date || "";
      const categoryText = work.category || "";
      meta.textContent = [dateText, categoryText]
        .filter(Boolean)
        .join(" / ");
      body.appendChild(meta);

      // タイトル
      const titleRow = document.createElement("div");
      titleRow.className = "card__title-row";
      const title = document.createElement("h3");
      title.className = "card__title";
      const titleLink = document.createElement("a");
      titleLink.href = work.contentPath;
      titleLink.textContent = work.title || "";
      titleLink.dataset.noPreview = "";
      titleLink.addEventListener("click", (event) => {
        event.stopPropagation();
      });
      title.appendChild(titleLink);
      titleRow.appendChild(title);
      body.appendChild(titleRow);

      // Role
      if (work.role) {
        const role = document.createElement("p");
        role.className = "card__meta card__meta--role";
        role.textContent = `${isEnglish ? "Role" : "担当"}: ${work.role}`;
        body.appendChild(role);
      }

      // 説明
      if (work.description) {
        const desc = document.createElement("p");
        desc.className = "card__description";
        desc.textContent = work.description;
        body.appendChild(desc);
      }

      // タグ
      const tagsArr = Array.isArray(work.tags)
        ? work.tags
        : String(work.tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);

      if (tagsArr.length) {
        const tagRow = document.createElement("div");
        tagRow.className = "card__tags";
        tagsArr.forEach((t) => {
          const tag = document.createElement("span");
          tag.className = "tag";
          tag.textContent = t;

          // タグクリック時はイベント伝播を止めてフィルタリング
          tag.addEventListener("click", (e) => {
            e.stopPropagation();
            if (searchInput) searchInput.value = t;
            if (categorySelect) categorySelect.value = "";
            render();
          });

          tag.tabIndex = 0;
          tag.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              ev.stopPropagation();
              tag.click();
            }
          });

          tagRow.appendChild(tag);
        });
        body.appendChild(tagRow);
      }

      // 外部リンク (カードクリックと分けるため stopPropagation)
      if (work.links && work.links.length) {
        const actions = document.createElement("div");
        actions.className = "card__actions";
        work.links.forEach((link) => {
          const a = document.createElement("a");
          a.href = link.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = link.label || "Link";
          a.addEventListener("click", (e) => {
            e.stopPropagation();
          });
          actions.appendChild(a);
        });
        body.appendChild(actions);
      }

      card.appendChild(body);

      // カード全体クリックでモーダル表示
      card.addEventListener("click", () => {
        if (work.contentPath && window.openPortfolioModal) {
          const lang = document.documentElement.lang;
          const isEn = lang === "en";

          // モーダル内のタグクリック時のハンドラ
          const linkHandler = (tag) => {
            if (tag && searchInput) {
              searchInput.value = tag;
              if (categorySelect) categorySelect.value = "";
              render();
              updateUrlParams(tag, "");
            }
          };

          window.openPortfolioModal(
            work.contentPath,
            isEn,
            linkHandler,
          );
        }
      });

      listEl.appendChild(card);
    });
  }

  // 初期化実行

  // 一覧関連のイベント登録と初期読み込みは #portfolioList がある場合のみ実行する
  if (hasList) {
    if (searchInput) {
      searchInput.addEventListener("input", render);
    }
    if (categorySelect) {
      categorySelect.addEventListener("change", render);
    }

    loadWorks();
  }

  // もし一覧が無ければ、モーダル呼び出し等の外部公開 API はそのまま利用可能な状態にする
});
