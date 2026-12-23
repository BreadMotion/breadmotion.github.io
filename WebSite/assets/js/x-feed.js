// Load the X widget when a page or portfolio dialog contains an embed.
(() => {
  let loading;
  function loadWidgets(container = document) {
    if (!container.querySelector("blockquote.twitter-tweet")) return;
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        if (window.twttr?.widgets) return resolve(window.twttr.widgets);
        const script = document.createElement("script");
        script.src = "https://platform.twitter.com/widgets.js";
        script.async = true;
        script.onload = () => resolve(window.twttr?.widgets);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    loading.then((widgets) => widgets?.load(container === document ? document.body : container))
      .catch(() => { /* The original post links remain available. */ });
  }
  window.ensureTwttrLoad = loadWidgets;
  loadWidgets();
})();
