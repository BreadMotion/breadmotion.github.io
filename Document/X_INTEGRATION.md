# X の埋め込み

トップに掲載する投稿は、日本語の [トップページ](../WebSite/index.html) の `#xMediaFeed` で管理します。投稿を差し替えたら `WebSite/` で `npm run build:static` を実行し、英語トップにも反映します。日本語トップは元の投稿を埋め込みます。英語トップは英語の説明付きリンクで映像や投稿に案内します。差し替えた投稿には [英語表示の設定](../WebSite/tools/locales/static.js) で内容に合ったリンク名を付けます。

記事・作品では Markdown に投稿 URL または埋め込み HTML を記載します。

```md
[!X](https://x.com/pankun2000_/status/2085574143513342190)
```

リンクカードと X の記法は [markdown-media.js](../WebSite/tools/markdown-media.js) で変換します。ページに投稿があるとき、[x-feed.js](../WebSite/assets/js/x-feed.js) が表示時にウィジェットを読み込みます。作品ダイアログを開いて挿入された投稿にも同じ処理を使います。

トップは投稿へのリンクを HTML に持つため、外部ウィジェットが読み込めない環境でも投稿を開けます。現在の公開ページは X API による定期取得や `publish.x.com` のビルド時取得に依存しません。
