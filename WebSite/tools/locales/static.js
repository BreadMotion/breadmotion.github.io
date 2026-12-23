/**
 * @file locales/static.js
 * @description 静的 HTML 翻訳用の多言語ロケール定義（英語版）
 * @summary
 *   - index.html, blog.html, portfolio.html, contact.html の翻訳データ
 *   - CSS セレクタベースで翻訳対象を指定
 *   - translate-static.js から参照
 * @recent_changes
 *   - products.html を削除し、portfolio.html へリダイレクトするよう変更
 */

module.exports = {
  en: {
    // -------------------------------------------------------------------------
    // Common (Header, Footer, Meta, etc.)
    // -------------------------------------------------------------------------
    common: {
      html: { attr: "lang", value: "en" },

      // Header Navigation
      ".site-nav a[data-nav='index.html']": "Home",
      ".site-nav a[data-nav='blog.html']": "Blog",
      ".site-nav a[data-nav='portfolio.html']": "Portfolio",
      ".site-nav a[data-nav$='contact.html']": "Contact",

      // Footer
      ".site-footer__left": "© 2025 PanKUN",
    },

    // -------------------------------------------------------------------------
    // index.html
    // -------------------------------------------------------------------------
    index: {
      title: "PanKUN | Portfolio",
      "meta[name='description']": {
        attr: "content",
        value: "Engineer PanKUN Portfolio",
      },
      "meta[property='og:title']": {
        attr: "content",
        value: "PanKUN Portfolio | pankun.dev",
      },
      "meta[property='og:description']": {
        attr: "content",
        value: "Engineer PanKUN Portfolio",
      },
      "meta[name='twitter:title']": {
        attr: "content",
        value: "PanKUN Portfolio | pankun.dev",
      },
      "meta[name='twitter:description']": {
        attr: "content",
        value: "Engineer PanKUN Portfolio",
      },

      ".featured-author": "PanKUN / Game development",
      "#featured-title": "Reimei no Yu",
      ".featured-summary": "Inspect the guest rooms of a hot spring inn and spot the paranormal events in this horror game.",
      ".featured-role": "Sole engineer · Unity / C# · Steam",
      ".featured-link": "Explore the game",
      ".home-works h2": "More projects",
      ".home-works-link": "All projects",
      ".home-blog h2": "Latest articles",
      ".home-blog-link": "All articles",
      ".home-contact h2": "Contact",
      ".home-contact a": "Get in touch about game or tool development",
      "#xMediaFeed a": "View development update on X",
      '#xMediaFeed a[href*="/status/2085574143513342190"]': "Watch scrap break apart and turn into materials",
      '#xMediaFeed a[href*="/status/2079889623678144776"]': "See the GPU rendering work on the scrap game",
      '#xMediaFeed a[href*="/status/2072821857447989534"]': "Watch procedural swimming in Dynasty of Jaws",

      // Profile (#about)
      "#about .section__title": "Profile",

      // Card: Experience
      ".card__title:contains('経験')": "Experience",
      ".profile-label:contains('学生')": "Student Dev",
      ".profile-value:contains('4 年')": "Approx. 4 years",
      ".profile-label:contains('業務')":
        "Professional / Personal",
      ".profile-value:contains('3.5 年')":
        "3.5 years",
      ".profile-note:contains('ゲーム開発やツール')":
        "I develop games, tools and websites, and set up the infrastructure that supports them.",

      // Card: Tech Stack
      ".card__title:contains('Tech Stack')": "Tech Stack",

      // Card: Focus
      ".card__title:contains('得意領域')":
        "Focus / Expertise",
      ".profile-label:contains('ゲームクライアント')":
        "Game Client",
      ".profile-value:contains('ゲームロジック')":
        "Game Logic / Core Logic / Asset Ops / UI/UX / Effects",
      ".profile-label:contains('ツール開発')": "Tool Dev",
      ".profile-value:contains('Discord Bot')":
        "Discord Bot / Slack Bot / Automation / CI/CD / Internal Tools / API Dev",
      ".profile-label:contains('インフラ遊び')":
        "Infrastructure",
      ".profile-value:contains('自宅常駐サーバー')":
        "Home Server (Discord Bot, API Minecraft, Tunneling)",
      ".profile-note:contains('必要なものは自前で')":
        "Adopting a 'build it yourself if needed' style, I often work on environment setups around client development.",

      ".section--recommend .section__title": "Recommended articles",
    },

    // -------------------------------------------------------------------------
    // blog.html
    // -------------------------------------------------------------------------
    blog: {
      title: "PanKUN | Blog",
      "meta[name='description']": {
        attr: "content",
        value: "Engineer PanKUN Technical Blog",
      },
      "meta[property='og:description']": {
        attr: "content",
        value: "Engineer PanKUN Technical Blog",
      },
      "meta[name='twitter:description']": {
        attr: "content",
        value: "Engineer PanKUN Technical Blog",
      },

      ".page-header h1": "Blog",
      ".page-header p":
        "Technical notes and knowledge regarding game development, including Unity, UE5, and tool development.",

      ".section-header h2": "Articles",

      ".blog-filter__label:contains('カテゴリ')":
        "Category",
      "#blogCategoryFilter option[value='']": "All",

      ".blog-filter__label:contains('検索')": "Search",
      "#blogSearch": {
        attr: "placeholder",
        value: "Search by title, description, or tags",
      },

      "#blogEmptyMessage":
        "No articles match the criteria.",
    },

    // -------------------------------------------------------------------------
    // portfolio.html
    // -------------------------------------------------------------------------
    portfolio: {
      title: "PanKUN | Portfolio",
      "meta[name='description']": {
        attr: "content",
        value: "Engineer PanKUN Portfolio List",
      },
      "meta[property='og:title']": {
        attr: "content",
        value: "PanKUN Portfolio | pankun.dev",
      },
      "meta[property='og:description']": {
        attr: "content",
        value: "Engineer PanKUN Portfolio List",
      },
      "meta[name='twitter:title']": {
        attr: "content",
        value: "PanKUN Portfolio | pankun.dev",
      },
      "meta[name='twitter:description']": {
        attr: "content",
        value: "Engineer PanKUN Portfolio List",
      },

      ".page-header h1": "Portfolio",
      ".page-header p:contains('制作した公開可能')":
        "Summarizing created games, tools, and participating projects.",
      ".page-header p:contains('個人制作')":
        "Publishing personal works, indie games, and professional involvements as much as possible.",

      ".section-header h2": "Works List",

      ".portfolio-filter__label:contains('カテゴリ')":
        "Category",
      "#portfolioCategoryFilter option[value='']": "All",

      ".portfolio-filter__label:contains('検索')": "Search",
      "#portfolioSearch": {
        attr: "placeholder",
        value: "Search by title, description, or tags",
      },

      "#portfolioEmptyMessage":
        "No works match the criteria.",
    },

    // -------------------------------------------------------------------------
    // contact.html
    // -------------------------------------------------------------------------
    contact: {
      title: "PanKUN | Contact",
      "meta[name='description']": {
        attr: "content",
        value: "Engineer PanKUN Contact Page",
      },
      "meta[property='og:title']": {
        attr: "content",
        value: "PanKUN Contact | pankun.dev",
      },
      "meta[property='og:description']": {
        attr: "content",
        value: "Engineer PanKUN Contact Page",
      },
      "meta[name='twitter:title']": {
        attr: "content",
        value: "PanKUN Contact | pankun.dev",
      },
      "meta[name='twitter:description']": {
        attr: "content",
        value: "Engineer PanKUN Contact Page",
      },

      ".page-header h1": "Contact",
      ".page-header p:contains('お仕事のご相談')":
        "Please use the form below for work inquiries or contacting me.",
      ".page-header .text-muted":
        'If the form is unavailable or you prefer email, write to <a href="mailto:pankun.dev@gmail.com" class="link-text">pankun.dev@gmail.com</a>.',

      ".section-header h2": "Contact Form",

      "label[for='name']":
        'Name <span class="badge-required">Required</span>',
      "#name": {
        attr: "placeholder",
        value: "Taro Yamada",
      },

      "label[for='email']":
        'Email <span class="badge-required">Required</span>',
      "#email": {
        attr: "placeholder",
        value: "example@email.com",
      },

      "label[for='phone']":
        'Phone Number <span class="badge-optional">Optional</span>',
      "#phone": {
        attr: "placeholder",
        value: "090-0000-0000",
      },

      "label[for='message']":
        'Message <span class="badge-required">Required</span>',
      "#message": {
        attr: "placeholder",
        value: "Please enter your inquiry here.",
      },

      ".btn-text": "Submit",
    },
  },
};
