(function () {
  "use strict";

  function readLocal(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  function writeLocal(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Buttons still work in this view when storage is unavailable.
    }
  }

  const CONFIG = window.__POST_INTERACTIONS_CONFIG || {};
  const API_BASE = (CONFIG.apiUrl || "").replace(
    /\/+$/,
    "",
  ); // no trailing slash
  const PAGE_POST_ID =
    CONFIG.postId ||
    document.body.getAttribute("data-post-id") ||
    "";

  function likeCountKey(postId) {
    return `post_like_count_${postId}`;
  }
  function likeUserKey(postId) {
    return `post_liked_by_user_${postId}`;
  }
  const bookmarkKey = "post_bookmarks_v1";

  function setLikeButtonState(btn, liked, count) {
    if (!btn) return;
    btn.setAttribute(
      "aria-pressed",
      liked ? "true" : "false",
    );
    const countEl = btn.querySelector(".like-count");
    if (countEl)
      countEl.textContent = String(
        Number.isFinite(count) ? count : 0,
      );
    if (liked) btn.classList.add("is-liked");
    else btn.classList.remove("is-liked");
  }

  function setBookmarkButtonState(btn, bookmarked) {
    if (!btn) return;
    btn.setAttribute(
      "aria-pressed",
      bookmarked ? "true" : "false",
    );
    if (bookmarked) btn.classList.add("is-bookmarked");
    else btn.classList.remove("is-bookmarked");
  }

  async function requestCount(postId, action = "get") {
    const url = new URL(API_BASE);
    const options = { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(10000) };
    if (action === "get") {
      url.searchParams.set("postId", postId);
      url.searchParams.set("action", action);
    } else {
      options.method = "POST";
      options.body = JSON.stringify({ postId, action });
    }
    const response = await fetch(url, options);
    if (!response.ok) throw new Error("Like request failed");
    const data = await response.json();
    const count = data?.likes ?? data?.result?.likes;
    if (data?.ok === false || !/^[0-9]+$/.test(String(count)) || !Number.isSafeInteger(Number(count))) {
      throw new Error("Invalid like count");
    }
    return Number(count);
  }

  function initAll() {
    const containers = [...document.querySelectorAll(".post-actions")];
    if (!containers.length || !PAGE_POST_ID) return;
    const postId = PAGE_POST_ID;
    let liked = !!readLocal(likeUserKey(postId), false);
    let count = Number(readLocal(likeCountKey(postId), 0)) || 0;
    let revision = 0;
    let busy = false;
    const likeButtons = containers.map(el => el.querySelector(".btn-like")).filter(Boolean);
    const bookmarkButtons = containers.map(el => el.querySelector(".btn-bookmark")).filter(Boolean);
    let bookmarks = readLocal(bookmarkKey, []);
    if (!Array.isArray(bookmarks)) bookmarks = [];

    function renderLikes() {
      for (const button of likeButtons) {
        setLikeButtonState(button, liked, count);
        button.disabled = busy;
      }
    }
    function renderBookmarks() {
      for (const button of bookmarkButtons) setBookmarkButtonState(button, bookmarks.includes(postId));
    }
    renderLikes();
    renderBookmarks();

    if (API_BASE) {
      requestCount(postId).then(value => {
        if (revision) return;
        count = value;
        writeLocal(likeCountKey(postId), count);
        renderLikes();
      }).catch(() => { /* Retain the last known count. */ });
    }
    for (const button of likeButtons) {
      button.addEventListener("click", async () => {
        if (busy) return;
        busy = true;
        revision++;
        renderLikes();
        const status = button.parentElement.querySelector(".like-status");
        if (status) status.textContent = "";
        try {
          count = API_BASE ? await requestCount(postId, liked ? "unlike" : "like")
            : Math.max(0, count + (liked ? -1 : 1));
          liked = !liked;
          writeLocal(likeCountKey(postId), count);
          writeLocal(likeUserKey(postId), liked);
        } catch {
          if (status) status.textContent = document.documentElement.lang === "en"
            ? "Could not update your like." : "いいねを更新できませんでした。";
        } finally {
          busy = false;
          renderLikes();
        }
      });
    }
    for (const button of bookmarkButtons) {
      button.addEventListener("click", () => {
        const stored = readLocal(bookmarkKey, bookmarks);
        bookmarks = Array.isArray(stored) ? stored : [];
        bookmarks = bookmarks.includes(postId) ? bookmarks.filter(id => id !== postId) : [...bookmarks, postId];
        writeLocal(bookmarkKey, bookmarks);
        renderBookmarks();
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll);
  else initAll();
})();
